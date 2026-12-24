---
title: "I Replaced My Vector Database with JSON Files in a Lambda"
date: "2026-12-18"
tags: ["AWS", "Lambda", "Serverless", "Embeddings", "RAG"]
description: "For a small RAG dataset, the vector database was the one always-on, most expensive piece. So I computed embeddings offline, shipped them as JSON inside the Lambda package, and searched them in memory with exact cosine similarity. Nothing bills while it's idle."
---

When I built a small RAG project, the retrieval side looked like every RAG tutorial: embed the question, ask a vector database for the nearest chunks, hand them to the model. It worked. Then I looked at the bill.

The dataset was small, and it barely changed. Yet the vector database was the only part of the stack that ran all day, whether anyone asked a question or not. It was also the most expensive part.

So I took it out. The embeddings now live in JSON files inside the AWS Lambda package. They're loaded into memory when the function starts, and every query is a brute-force cosine similarity search in NumPy. The whole thing is serverless, and nothing bills while it sits idle.

This post covers how it works, why it's cheaper, and where it stops making sense.

## The usual setup

The standard serverless RAG retrieval path has four steps:

1. A **query** comes in through API Gateway or a function URL.
2. A **Lambda** embeds the query with the same model used for the documents.
3. The Lambda sends that vector to a **vector database** (a managed service, or Postgres with `pgvector` on an instance).
4. The database returns the **top-k** most similar chunks, and the Lambda passes them to the LLM.

Steps 1, 2 and 4 cost nothing when there's no traffic. Step 3 does. Most vector databases are a cluster, an instance or a tier with a monthly floor, and you pay for it around the clock. For a large, fast-changing corpus that's a fair trade. For a few thousand chunks that change once a month, you're paying a lot to keep idle hardware warm.

## What I built instead

I split the work into two phases.

**Build time (offline, once per data change):**

1. Chunk the source documents.
2. Embed every chunk with an embedding model.
3. Write the results to JSON files: an id, the chunk text, any small metadata, and the embedding.
4. Package those files with the Lambda code and deploy.

**Request time (inside the Lambda):**

1. On **cold start**, read the JSON, stack the embeddings into one NumPy matrix, and L2-normalize each row. This happens once per container, not once per request.
2. Per request, embed the query with the same model and normalize it.
3. Compute similarity with a single matrix-vector product, take the top k, and return the chunks.

Once the vectors are normalized, cosine similarity is just a dot product. That makes the whole search one line of linear algebra. Here's the core of it. This is an illustration, not the exact production code:

```python
import json
import numpy as np

# Runs once per container, at cold start.
with open("embeddings.json") as f:
    records = json.load(f)

IDS = [r["id"] for r in records]
TEXTS = [r["text"] for r in records]
M = np.asarray([r["embedding"] for r in records], dtype=np.float32)
M /= np.linalg.norm(M, axis=1, keepdims=True)   # unit rows: dot product == cosine
del records                                      # free the parsed Python lists


def search(query_vec, k=5):
    k = min(k, len(IDS))
    q = np.asarray(query_vec, dtype=np.float32)
    q /= np.linalg.norm(q)
    scores = M @ q                                   # one score per chunk
    top = np.argpartition(-scores, k - 1)[:k]        # best k, unordered
    top = top[np.argsort(-scores[top])]              # order them
    return [(IDS[i], TEXTS[i], float(scores[i])) for i in top]
```

`argpartition` finds the best k without sorting every score, which matters a little as the dataset grows. Everything else is plain NumPy.

The query embedding is still a network call to the embedding model. What's gone is the call to a separate database.

## Why it's cheaper

**You pay per request.** Lambda bills for invocations and compute time. With no traffic, retrieval costs nothing. The vector database's always-on charge is gone from my bill.

**There's one less service.** No cluster to size, no connection pool, no database credentials to rotate, no VPC setup to reach a private database, no index to rebuild. The search sits in the same process as the handler, so there's no network hop for retrieval either.

**The data is versioned with the code.** The embeddings ship in the same deploy as the function. Rolling back the code rolls back the data, and there's never a moment where the code expects one schema and the database has another.

## Is brute force fast enough?

Exact search compares the query against every vector. For N vectors of dimension d, that's **N × d multiply-adds**.

A rough example: 10,000 vectors at 768 dimensions is about 7.7 million multiply-adds over a 30 MB `float32` matrix. NumPy hands that to an optimized BLAS routine, and it finishes in a few milliseconds at most. The query embedding call, which goes over the network, usually takes longer than that.

Brute force also has a quiet advantage: it's **exact**. Approximate indexes like HNSW or IVF trade some recall for speed. At this size there's nothing to trade, so every query gets the true top k.

Cost grows linearly with N, and that's the main reason this approach has a ceiling.

## The trade-offs

This is not free. Here's what you give up.

- **Package size limits.** [Lambda's limits](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) apply. A .zip package can be 50 MB zipped when you upload it directly, and 250 MB unzipped including layers. A container image can be up to 10 GB. The embeddings count against those limits, alongside NumPy itself.
- **JSON is bloated.** A `float32` takes 4 bytes in binary, but as JSON text it's usually 10 to 22 characters, depending on how many digits you keep. The 10,000 × 768 example is 30 MB as a `.npy` file, 15 MB as `float16`, and roughly 75 to 170 MB as JSON. If size becomes a problem, switch to `.npy` (or `float16`) first. I kept JSON because it's easy to inspect and diff.
- **Cold starts parse the whole file.** Every new container reads and parses every vector before it can answer. That's fast for small files and noticeable for large ones. AWS also [bills for that initialization time](https://aws.amazon.com/blogs/compute/aws-lambda-standardizes-billing-for-init-phase/). Binary formats load much faster than JSON.
- **New data means a redeploy.** You can't insert a vector at runtime. Every content change goes through the build step and a new deployment. That's fine for data that changes weekly and painful for data that changes every minute.
- **Memory grows with the data.** The whole matrix lives in RAM, in every warm container. Raising Lambda's memory setting also raises its price per millisecond, so a large matrix makes every request a bit more expensive.

## When to move to a real vector database

I'd switch back when any of these become true:

- **The dataset passes roughly 100k vectors.** Package size, cold-start time and linear scan cost all start to hurt around there.
- **Writes are frequent.** If users add documents and expect them to be searchable right away, redeploying on every change doesn't work.
- **You need metadata filters.** "Top 5, but only from this tenant, after this date" is easy to express in a database and awkward to bolt onto a NumPy array, especially with good performance.
- **Several services share the vectors.** Bundling the data into one function's package works when that function is the only reader.
- **You need approximate search.** Once exact search is too slow, you want HNSW or IVF, and that's what vector databases are built to do.

## Wrap-up

A vector database is the right tool for large, changing, shared data. For a small, mostly static RAG dataset, it can be the most expensive part of the system while doing the least work.

Computing embeddings offline, shipping them with the function and searching them in memory gave me exact results in milliseconds, one less service to run, and a bill that drops to zero when nobody is using it.

If you have built something similar, or moved the other way, connect with me on [LinkedIn](https://www.linkedin.com/in/subhash-chandra-bose-lavu).
