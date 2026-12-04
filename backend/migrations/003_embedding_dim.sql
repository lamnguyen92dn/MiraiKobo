-- 003: gateway nội bộ cung cấp BAAI/bge-m3 (quan sát 01/10/2026: /v1/embeddings trả vector 1024 chiều).
ALTER TABLE policy_chunks ALTER COLUMN embedding TYPE vector(1024);
