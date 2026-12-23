//! Optional AI assistant: sends a locally-built hardware context plus the
//! user's question to an OpenAI-compatible chat-completions endpoint.
//! The API key is stored locally (user-only file) and never leaves the
//! machine except in the Authorization header of the request the user
//! explicitly triggers. No telemetry, no background calls.

use crate::{AppError, AppResult};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct AiConfig {
    /// Base URL, e.g. http://127.0.0.1:8787, https://api.openai.com/v1 or
    /// https://api.anthropic.com/v1
    pub base_url: String,
    pub model: String,
    /// Stored only when the user chooses; kept in a user-only file.
    pub api_key: String,
    pub enabled: bool,
}

/// Fills the default config used on this machine (a local Anthropic-style
/// gateway) when the user has not configured anything yet.
pub fn default_config() -> AiConfig {
    AiConfig {
        base_url: "http://127.0.0.1:8787".into(),
        model: "claude-sonnet-5".into(),
        api_key: String::new(),
        enabled: false,
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AiChatResponse {
    pub reply: String,
    pub model: String,
    pub usage: Option<u32>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AiChatRequest {
    pub question: String,
    /// Short, locally-built description of the machine (no identifiers).
    pub context: String,
    #[serde(default)]
    pub history: Vec<AiMessage>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AiMessage {
    pub role: String,
    pub content: String,
}

fn config_path() -> PathBuf {
    #[cfg(windows)]
    {
        if let Ok(appdata) = std::env::var("APPDATA") {
            return PathBuf::from(appdata).join("VantageFree").join("ai.json");
        }
    }
    std::env::temp_dir().join("VantageFree").join("ai.json")
}

pub fn load_config() -> AppResult<AiConfig> {
    let path = config_path();
    if !path.exists() {
        return Ok(default_config());
    }
    let raw = std::fs::read_to_string(&path)
        .map_err(|e| AppError::from(format!("Could not read AI settings: {e}")))?;
    let mut cfg = serde_json::from_str::<AiConfig>(&raw)
        .map_err(|e| AppError::from(format!("Invalid AI settings file: {e}")))?;
    if cfg.base_url.trim().is_empty() {
        cfg.base_url = default_config().base_url;
    }
    if cfg.model.trim().is_empty() {
        cfg.model = default_config().model;
    }
    Ok(cfg)
}

fn save_config(cfg: &AiConfig) -> AppResult<()> {
    let path = config_path();
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir)
            .map_err(|e| AppError::from(format!("Could not create settings folder: {e}")))?;
    }
    let json = serde_json::to_string_pretty(cfg)
        .map_err(|e| AppError::from(format!("Could not serialize AI settings: {e}")))?;
    std::fs::write(&path, json)
        .map_err(|e| AppError::from(format!("Could not write AI settings: {e}")))?;
    #[cfg(windows)]
    {
        // Best-effort: restrict the file to the current user.
        let _ = std::process::Command::new("icacls")
            .arg(&path)
            .args(["/inheritance:r", "/grant:r", &format!("{}:F", whoami()), "/Q"])
            .output();
    }
    Ok(())
}

#[cfg(windows)]
fn whoami() -> String {
    std::env::var("USERNAME").unwrap_or_else(|_| "USER".into())
}

#[tauri::command]
pub fn ai_get_config() -> AppResult<AiConfig> {
    load_config()
}

#[tauri::command]
pub fn ai_save_config(config: AiConfig) -> AppResult<AiConfig> {
    let mut cfg = config;
    cfg.base_url = cfg.base_url.trim().trim_end_matches('/').to_string();
    if cfg.base_url.is_empty() {
        cfg.base_url = default_config().base_url;
    }
    if cfg.model.trim().is_empty() {
        cfg.model = default_config().model;
    }
    save_config(&cfg)?;
    Ok(cfg)
}

#[derive(Debug, Deserialize)]
struct ChatCompletion {
    choices: Option<Vec<Choice>>,
    model: Option<String>,
    usage: Option<Usage>,
}
#[derive(Debug, Deserialize)]
struct Choice {
    message: Option<Msg>,
}
#[derive(Debug, Deserialize)]
struct Msg {
    content: Option<String>,
}
#[derive(Debug, Deserialize)]
struct Usage {
    total_tokens: Option<u32>,
}

/// Sends one chat request to the configured OpenAI-compatible endpoint.
/// Blocking: run from a worker thread.
pub fn chat(cfg: &AiConfig, req: &AiChatRequest) -> AppResult<AiChatResponse> {
    // A key is optional: local gateways (e.g. http://127.0.0.1:8787) may not
    // need one. Hosted APIs will reject the request with a clear error.
    let question = req.question.trim();
    if question.is_empty() {
        return Err(AppError::from("Please type a question first."));
    }

    let system = format!(
        "You are the AI assistant inside Vantage Free, a free Lenovo Vantage alternative for Windows. \
Answer the user's question about their PC using the hardware context below when relevant. \
Be concise, factual and practical. Never invent values that are not in the context; say what is unknown. \
Never ask for passwords, serial numbers or personal data. Do not mention or recommend paid subscriptions.\n\n\
Device context:\n{}",
        req.context
    );

    let mut messages: Vec<serde_json::Value> = vec![serde_json::json!({"role": "system", "content": system})];
    for m in &req.history {
        messages.push(serde_json::json!({"role": m.role, "content": m.content}));
    }
    messages.push(serde_json::json!({"role": "user", "content": question}));

    let base = cfg.base_url.trim_end_matches('/');
    // Anthropic-compatible gateways expose /v1/messages; OpenAI-compatible
    // ones expose /v1/chat/completions. A bare host (e.g. http://127.0.0.1:8787)
    // is probed for /v1/models to learn which protocol it speaks.
    let anthropic = if base.contains("/v1") && !base.contains("/chat") {
        true
    } else if !base.contains("/v1") && !base.contains("/chat") {
        probe_anthropic(base)
    } else {
        false
    };
    if anthropic {
        let url = if base.contains("/v1") {
            format!("{base}/messages")
        } else {
            format!("{base}/v1/messages")
        };
        let mut messages: Vec<serde_json::Value> = Vec::new();
        for m in &req.history {
            messages.push(serde_json::json!({"role": m.role, "content": m.content}));
        }
        messages.push(serde_json::json!({"role": "user", "content": question}));
        let body = serde_json::json!({
            "model": cfg.model,
            "system": system,
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 900
        });
        let mut builder = ureq::post(&url)
            .config()
            .timeout_global(Some(std::time::Duration::from_secs(90)))
            .build()
            .header("anthropic-version", "2023-06-01")
            .header("Content-Type", "application/json");
        if !cfg.api_key.trim().is_empty() {
            builder = builder.header("x-api-key", cfg.api_key.trim());
        }
        let mut response = builder
            .send_json(body)
            .map_err(|e| AppError::from(describe_error(&url, e)))?;
        let text = response
            .body_mut()
            .read_to_string()
            .map_err(|e| AppError::from(format!("Could not read the AI reply: {e}")))?;
        let parsed: AnthropicMessage = serde_json::from_str(&text).map_err(|_| {
            AppError::from(format!(
                "Unexpected response from the AI endpoint: {}",
                truncate(&text, 300)
            ))
        })?;
        let reply = parsed
            .content
            .unwrap_or_default()
            .into_iter()
            .filter(|b| b.kind.as_deref() == Some("text"))
            .filter_map(|b| b.text)
            .collect::<Vec<_>>()
            .join("\n");
        if reply.trim().is_empty() {
            return Err(AppError::from("The AI endpoint returned an empty reply."));
        }
        let total = parsed
            .usage
            .map(|u| u.input_tokens.unwrap_or(0) + u.output_tokens.unwrap_or(0));
        return Ok(AiChatResponse {
            reply,
            model: parsed.model.unwrap_or_else(|| cfg.model.clone()),
            usage: total,
        });
    }

    let url = if base.contains("/v1") {
        format!("{base}/chat/completions")
    } else {
        format!("{base}/v1/chat/completions")
    };
    let body = serde_json::json!({
        "model": cfg.model,
        "messages": messages,
        "temperature": 0.3,
        "max_tokens": 900,
        "stream": false
    });

    let mut builder = ureq::post(&url)
        .config()
        .timeout_global(Some(std::time::Duration::from_secs(60)))
        .build()
        .header("Content-Type", "application/json");
    if !cfg.api_key.trim().is_empty() {
        builder = builder.header("Authorization", &format!("Bearer {}", cfg.api_key.trim()));
    }
    let mut response = builder
        .send_json(body)
        .map_err(|e| AppError::from(describe_error(&url, e)))?;

    let text = response
        .body_mut()
        .read_to_string()
        .map_err(|e| AppError::from(format!("Could not read the AI reply: {e}")))?;

    let parsed: ChatCompletion = serde_json::from_str(&text)
        .map_err(|_| AppError::from(format!("Unexpected response from the AI endpoint: {}", truncate(&text, 300))))?;

    let reply = parsed
        .choices
        .and_then(|c| c.into_iter().next())
        .and_then(|c| c.message)
        .and_then(|m| m.content)
        .unwrap_or_default();
    if reply.trim().is_empty() {
        return Err(AppError::from("The AI endpoint returned an empty reply."));
    }
    Ok(AiChatResponse {
        reply,
        model: parsed.model.unwrap_or_else(|| cfg.model.clone()),
        usage: parsed.usage.and_then(|u| u.total_tokens),
    })
}

/// Detects an Anthropic-compatible gateway: GET {base}/v1/models returns
/// {"data":[{"id":...,"type":"model"}]}. OpenAI-compatible endpoints also
/// return a data array, so presence alone is not enough; we treat a gateway
/// that answers /v1/models and does NOT contain an OpenAI-shaped
/// "object":"list" as Anthropic-style. This endpoint returns plain {"data":...}.
fn probe_anthropic(base: &str) -> bool {
    let url = format!("{base}/v1/models");
    let mut ok = false;
    if let Ok(mut r) = ureq::get(&url)
        .config()
        .timeout_global(Some(std::time::Duration::from_secs(4)))
        .build()
        .call()
    {
        if let Ok(text) = r.body_mut().read_to_string() {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(&text) {
                let has_data = v.get("data").map(|d| d.is_array()).unwrap_or(false);
                let openai_list = v
                    .get("data")
                    .and_then(|d| d.as_array())
                    .and_then(|a| a.first())
                    .map(|m| m.get("object").is_some())
                    .unwrap_or(false);
                ok = has_data && !openai_list;
            }
        }
    }
    ok
}

#[derive(Debug, Deserialize)]
struct AnthropicMessage {
    content: Option<Vec<AnthropicBlock>>,
    model: Option<String>,
    usage: Option<AnthropicUsage>,
}
#[derive(Debug, Deserialize)]
struct AnthropicBlock {
    #[serde(rename = "type")]
    kind: Option<String>,
    text: Option<String>,
}
#[derive(Debug, Deserialize)]
struct AnthropicUsage {
    input_tokens: Option<u32>,
    output_tokens: Option<u32>,
}

fn describe_error(url: &str, err: ureq::Error) -> String {
    match err {
        ureq::Error::StatusCode(code) => {
            let hint = match code {
                401 => " (check your API key)",
                403 => " (key not allowed for this endpoint)",
                404 => " (check the base URL and model name)",
                429 => " (rate limit or out of quota)",
                _ => "",
            };
            format!("AI endpoint {url} returned HTTP {code}{hint}")
        }
        ureq::Error::Io(e) => format!("Could not reach {url}: {e}"),
        ureq::Error::Timeout(_) => format!("The AI endpoint {url} timed out."),
        ureq::Error::HostNotFound => format!("Could not resolve the AI endpoint host in {url}."),
        ureq::Error::ConnectionFailed => format!("Could not connect to {url}."),
        ureq::Error::Tls(e) => format!("TLS error contacting {url}: {e}"),
        ureq::Error::BadUri(_) => format!("Invalid AI endpoint URL: {url}"),
        other => format!("AI request failed: {other}"),
    }
}

fn truncate(s: &str, n: usize) -> String {
    s.chars().take(n).collect::<String>()
}

/// Sends a tiny prompt to the configured endpoint and reports the model
/// that answered. Used by the "Test connection" button.
pub fn test_connection(cfg: &AiConfig) -> AppResult<String> {
    let req = AiChatRequest {
        question: "Reply with the single word: OK".into(),
        context: "This is a connection test from Vantage Free.".into(),
        history: Vec::new(),
    };
    let res = chat(cfg, &req)?;
    Ok(format!(
        "Connected — {} replied in {} tokens.",
        res.model,
        res.usage.map(|u| u.to_string()).unwrap_or_else(|| "?".into())
    ))
}
