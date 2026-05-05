# Security

Do not commit real `.env` files, API keys, local PDFs, or generated vector indexes.

If an OpenAI key is accidentally exposed, revoke it from the OpenAI dashboard immediately, create a new key, and rewrite any public Git history that contains the leaked value before pushing again.
