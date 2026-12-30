import { useEffect, useState } from "react";
import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CircleHelp,
  FileText,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Settings,
  Sparkles,
} from "lucide-react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [apiStatus, setApiStatus] = useState("Checking");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  async function refreshConversations() {
    const response = await fetch("/api/conversations/");
    if (!response.ok) throw new Error("Could not load conversations");

    const data = await response.json();
    setConversations(data);
  }

  useEffect(() => {
    async function initialize() {
      try {
        const health = await fetch("/api/health");
        if (!health.ok) throw new Error("API unavailable");

        setApiStatus("Connected");

        const response = await fetch("/api/conversations/");
        if (!response.ok) throw new Error("Could not load conversations");

        const data = await response.json();
        setConversations(data);
      } catch {
        setApiStatus("Disconnected");
      }
    }

    initialize();
  }, []);

  async function openConversation(id) {
    try {
      setError("");

      const response = await fetch(
        `/api/conversations/${id}/messages`
      );

      if (!response.ok) throw new Error("Could not load messages");

      const data = await response.json();

      setConversationId(id);
      setMessages(
        data.map((item) => ({
          text: item.content,
          sender: item.role,
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function newConversation() {
    setConversationId(null);
    setMessages([]);
    setMessage("");
    setError("");
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || isSending) return;

    setIsSending(true);
    setError("");

    try {
      let activeId = conversationId;

      if (!activeId) {
        const createResponse = await fetch("/api/conversations/", {
          method: "POST",
        });

        if (!createResponse.ok) {
          throw new Error("Could not create conversation");
        }

        const conversation = await createResponse.json();
        activeId = conversation.id;
        setConversationId(activeId);
      }

      const response = await fetch(
        `/api/conversations/${activeId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: "user",
            content: text,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Could not save your message");
      }

      const savedMessage = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          text: savedMessage.content,
          sender: "user",
        },
      ]);

      setMessage("");
      await refreshConversations();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f8fa] text-[#202124]">
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-gray-200 bg-white p-5 md:flex">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Bot size={23} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Alumnx AI</h1>
            <p className="text-xs text-gray-500">
              Conversational Assistant
            </p>
          </div>
        </div>

        <button
          onClick={newConversation}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={17} /> New conversation
        </button>

        <div className="mt-9">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          {[
            [MessageSquare, "AI Assistant"],
            [BriefcaseBusiness, "Find opportunities"],
            [FileText, "Resume analysis"],
            [BarChart3, "Analytics"],
          ].map(([Icon, label], index) => (
            <button
              key={label}
              className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm ${
                index === 0
                  ? "bg-indigo-50 font-semibold text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </div>

        <div className="mt-9 min-h-0 flex-1 overflow-y-auto">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Recent conversations
          </p>

          {conversations.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-400">
              No conversations yet.
            </p>
          ) : (
            conversations.map((item) => (
              <button
                key={item.id}
                onClick={() => openConversation(item.id)}
                className={`mb-1 w-full truncate rounded-lg px-3 py-2 text-left text-sm ${
                  conversationId === item.id
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.title}
              </button>
            ))
          )}
        </div>

        <div className="mt-auto border-t border-gray-100 pt-4">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50">
            <Settings size={18} /> Settings
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50">
            <CircleHelp size={18} /> Help and support
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[70px] shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 md:hidden">
              <Bot size={21} />
            </div>
            <div>
              <h2 className="text-sm font-semibold">AI Assistant</h2>
              <p className="text-xs text-gray-500">Alumnx AI Labs</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-2 text-xs text-gray-600">
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus === "Connected"
                  ? "bg-green-500"
                  : "bg-amber-500"
              }`}
            />
            API {apiStatus}
          </div>
        </header>

        <section className="flex flex-1 flex-col items-center overflow-y-auto px-4 py-8 md:px-8">
          <div className="my-auto w-full max-w-3xl">
            {messages.length === 0 ? (
              <div className="text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                  <Sparkles size={30} />
                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
                  ALUMNX AI LABS
                </p>

                <h1 className="text-3xl font-semibold tracking-tight text-gray-900 md:text-4xl">
                  How can I help you today?
                </h1>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-gray-500">
                  Ask about Alumnx programs, explore career opportunities,
                  or upload your resume to discover relevant jobs.
                </p>

                <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
                  {[
                    [MessageSquare, "Explore Alumnx", "Tell me about Alumnx AI Labs."],
                    [BriefcaseBusiness, "Find job opportunities", "Help me find relevant job opportunities."],
                    [FileText, "Analyse my resume", "I would like to analyse my resume."],
                    [BarChart3, "View insights", "Show me the analytics dashboard."],
                  ].map(([Icon, title, prompt]) => (
                    <button
                      key={title}
                      onClick={() => setMessage(prompt)}
                      className="rounded-xl border border-gray-200 bg-white p-4 text-left transition hover:border-indigo-300 hover:shadow-sm"
                    >
                      <Icon className="mb-3 text-indigo-600" size={20} />
                      <p className="text-sm font-semibold">{title}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((item, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      item.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-6 ${
                        item.sender === "user"
                          ? "rounded-br-sm bg-indigo-600 text-white"
                          : "rounded-bl-sm bg-white text-gray-800 shadow-sm"
                      }`}
                    >
                      {item.text}
                    </div>
                  </div>
                ))}

                <p className="text-center text-xs text-gray-400">
                  Your messages are saved in your conversation history.
                </p>
              </div>
            )}
          </div>
        </section>

        <footer className="shrink-0 px-4 pb-6 md:px-8">
          <div className="mx-auto max-w-3xl">
            {error && (
              <p className="mb-3 text-sm text-red-600">{error}</p>
            )}

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm focus-within:border-indigo-300"
            >
              <button
                type="button"
                title="Attach resume"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-indigo-600"
              >
                <Paperclip size={20} />
              </button>

              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Message Alumnx AI Assistant..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                disabled={!message.trim() || isSending}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                title="Send message"
              >
                <Send size={18} />
              </button>
            </form>

            <p className="mt-3 text-center text-[11px] text-gray-400">
              Alumnx AI Assistant · Responses will be grounded in the designated Knowledge Base.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;