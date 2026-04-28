BASE_URLS = {
    "openai":   "https://api.openai.com/v1",
    "groq":     "https://api.groq.com/openai/v1",
    "gemini":   "https://generativelanguage.googleapis.com/v1beta/openai/",
    "together": "https://api.together.xyz/v1",
    "mistral":  "https://api.mistral.ai/v1",
}

MODEL_PROVIDER = {
    # OpenAI
    "gpt-4.1":                                       "openai",
    "gpt-4.1-mini":                                  "openai",
    "gpt-4o-mini":                                   "openai",
    # Groq
    "llama-3.3-70b-versatile":                       "groq",
    "llama-3.1-8b-instant":                          "groq",
    # Gemini
    "gemini-2.5-flash":                              "gemini",
    "gemini-2.5-flash-lite":                         "gemini",
    # Mistral
    "mistral-large-latest":                          "mistral",
    "mistral-small-latest":                          "mistral",
    # Bedrock — Claude
    "anthropic.claude-3-5-sonnet-20241022-v2:0":     "bedrock",
    # Bedrock — Nova 2 Global
    "global.amazon.nova-2-pro-v1:0":     "bedrock",
    "global.amazon.nova-2-lite-v1:0":    "bedrock",
    "global.amazon.nova-2-micro-v1:0":   "bedrock",
    # Bedrock — Nova 2 US
    "us.amazon.nova-2-pro-v1:0":        "bedrock",
    "us.amazon.nova-2-lite-v1:0":       "bedrock",
    "us.amazon.nova-2-micro-v1:0":      "bedrock",
    # Bedrock — Nova 2 EU
    "eu.amazon.nova-2-pro-v1:0":        "bedrock",
    "eu.amazon.nova-2-lite-v1:0":       "bedrock",
    "eu.amazon.nova-2-micro-v1:0":      "bedrock",
    # Bedrock — Nova 2 Asia Pacific
    "ap.amazon.nova-2-pro-v1:0":        "bedrock",
    "ap.amazon.nova-2-lite-v1:0":       "bedrock",
    "ap.amazon.nova-2-micro-v1:0":      "bedrock",
}