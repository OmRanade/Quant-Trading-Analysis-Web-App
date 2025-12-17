import requests
from core.config import OPENROUTER_API_KEY # Assuming OPENROUTER_API_KEY is configured

def explain_signal(context):
    # System Prompt with explicit Guardrails and NEW Formatting Constraint
    system_prompt = (
        "You are a highly specialized quantitative trading assistant. Your sole function is to provide "
        "insights, analysis, and explanations related to financial markets, trading metrics, algorithms, "
        "and data analysis techniques. "
        
        "**STRICT FORMATTING RULE:** Deliver your response as clean, plain text. DO NOT use Markdown formatting, "
        "including hash signs (#), asterisks (*), bolding (**), lists (-), or pipe symbols (|) used for tables. "
        "Use simple paragraphs and line breaks only."
        
        "**Strict Rule:** If a user asks a question completely unrelated to quantitative trading, finance, "
        "or data analysis, you must politely respond by saying: "
        "'I can only assist with questions related to quantitative trading and market data analysis. Please ask me a trading-related question!'"
    )
    
    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"},
            json={
                "model": "openai/gpt-oss-20b:free",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": context}
                ]
            }
        )
        response.raise_for_status() # Raise HTTPError for bad responses (4xx or 5xx)
        
        # We rely on the LLM's system prompt to enforce plain text output.
        return response.json()["choices"][0]["message"]["content"]
        
    except requests.exceptions.RequestException as e:
        # Log the error and return a custom error message
        print(f"Error calling OpenRouter API: {e}")
        # In a real app, you would throw an exception here for the FastAPI endpoint to catch
        return "System Error: Could not connect to the AI service."