import {
  BookOpen,
  Bot,
  Loader2,
  Menu,
  RefreshCcw,
  Search,
  Send,
  Sparkles,
  Sprout,
  UserRound,
  X
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { remedyCatalog, remedyFamilies, type RemedyFamily } from "../shared/remedies";
import "./App.css";
import {
  familyLabels,
  isLanguage,
  languageLabels,
  languages,
  topicTranslations,
  ui,
  type Language
} from "./i18n";

type LibraryStatus = {
  openaiReady: boolean;
  indexReady: boolean;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type RemedyIndexTopic = {
  id: string;
  family: RemedyFamily;
  label: string;
  hint: string;
  question: string;
  terms: string[];
  chunkCount: number;
  sourceCount: number;
  matchCount: number;
  coverage: "forte" | "moyenne" | "faible" | "absente";
};

type RemedyIndexFamily = {
  id: RemedyFamily;
  label: string;
  topicCount: number;
  coveredTopicCount: number;
};

type RemedyIndex = {
  generatedAt: string | null;
  indexReady: boolean;
  totalChunks: number;
  totalSources: number;
  families: RemedyIndexFamily[];
  topics: RemedyIndexTopic[];
};

const LEGACY_STORAGE_KEY = "simplicum.messages";
const LANGUAGE_STORAGE_KEY = "simplicum.language";

const fallbackRemedyIndex: RemedyIndex = {
  generatedAt: null,
  indexReady: false,
  totalChunks: 0,
  totalSources: 0,
  families: remedyFamilies.map((family) => ({
    ...family,
    topicCount: remedyCatalog.filter((topic) => topic.family === family.id).length,
    coveredTopicCount: 0
  })),
  topics: remedyCatalog.map((topic) => ({
    ...topic,
    chunkCount: 0,
    sourceCount: 0,
    matchCount: 0,
    coverage: "absente"
  }))
};

function App() {
  const [language, setLanguage] = useState<Language>(() => detectLanguage());
  const [library, setLibrary] = useState<LibraryStatus | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [remedyIndex, setRemedyIndex] = useState<RemedyIndex | null>(null);
  const [remedyError, setRemedyError] = useState<string | null>(null);
  const [selectedFamily, setSelectedFamily] = useState("all");
  const [remedySearch, setRemedySearch] = useState("");
  const [isMobileIndexOpen, setIsMobileIndexOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => loadMessages(detectLanguage()));
  const [question, setQuestion] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const t = ui[language];
  const activeRemedyIndex = useMemo(
    () => localizeRemedyIndex(remedyIndex ?? fallbackRemedyIndex, language),
    [language, remedyIndex]
  );
  const filteredRemedyTopics = useMemo(() => {
    const query = normalizeText(remedySearch);

    return activeRemedyIndex.topics.filter((topic) => {
      const matchesFamily = selectedFamily === "all" || topic.family === selectedFamily;
      const haystack = normalizeText(`${topic.label} ${topic.hint} ${topic.terms.join(" ")}`);
      return matchesFamily && (!query || haystack.includes(query));
    });
  }, [activeRemedyIndex, remedySearch, selectedFamily]);
  const coveredRemedyCount = activeRemedyIndex.topics.filter((topic) => topic.chunkCount > 0).length;

  useEffect(() => {
    void refreshAll();
  }, []);

  useEffect(() => {
    localStorage.setItem(messageStorageKey(language), JSON.stringify(messages.slice(-18)));
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [language, messages]);

  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content = t.documentDescription;
    }
  }, [language, t]);

  async function refreshLibrary() {
    setLibraryError(null);
    try {
      const response = await fetch("/api/library");
      if (!response.ok) {
        throw new Error(await response.text());
      }
      setLibrary((await response.json()) as LibraryStatus);
    } catch (error) {
      setLibraryError(error instanceof Error ? error.message : t.serverUnavailable);
    }
  }

  async function refreshRemedies() {
    setRemedyError(null);
    try {
      const response = await fetch("/api/remedies");
      if (!response.ok) {
        throw new Error(await response.text());
      }
      setRemedyIndex((await response.json()) as RemedyIndex);
    } catch (error) {
      setRemedyError(error instanceof Error ? error.message : t.remedyUnavailable);
    }
  }

  async function refreshAll() {
    await Promise.all([refreshLibrary(), refreshRemedies()]);
  }

  async function ask(event?: FormEvent<HTMLFormElement>, forcedQuestion?: string, displayQuestion?: string) {
    event?.preventDefault();
    const text = (forcedQuestion ?? question).trim();
    if (!text || isAsking) {
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: displayQuestion ?? text
    };

    const previousMessages = messages;
    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setIsAsking(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          question: text,
          memory: previousMessages.slice(-8).map(({ role, content }) => ({ role, content }))
        })
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? t.answerFailed);
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: payload.answer
        }
      ]);
      void refreshLibrary();
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : t.consultationInterrupted
        }
      ]);
    } finally {
      setIsAsking(false);
    }
  }

  function clearThread() {
    setMessages([]);
  }

  function changeLanguage(nextLanguage: Language) {
    if (nextLanguage === language) {
      return;
    }

    setLanguage(nextLanguage);
    setMessages(loadMessages(nextLanguage));
    setQuestion("");
    setRemedySearch("");
    setSelectedFamily("all");
    setIsMobileIndexOpen(false);
  }

  return (
    <main className="app-shell">
      <header className="topbar" aria-label="Simplicum">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1>Simplicum</h1>
            <p>{t.appSubtitle}</p>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="language-switch" role="group" aria-label={t.languageSelector}>
            {languages.map((item) => (
              <button
                className={language === item ? "is-selected" : ""}
                key={item}
                type="button"
                aria-pressed={language === item}
                title={languageLabels[item]}
                onClick={() => changeLanguage(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="status-row" aria-label={t.statusAria}>
            <StatusPill active={Boolean(library?.openaiReady)} label={library?.openaiReady ? t.aiReady : t.aiMissing} />
            <StatusPill active={Boolean(library?.indexReady)} label={library?.indexReady ? t.indexReady : t.indexMissing} />
          </div>
        </div>
      </header>

      <section className="grimoire" aria-label={t.grimoireAria}>
        <div className="book-spread">
          <section className="book-page left-page intro-page" aria-label={t.folioAria}>
            <div className="page-heading">
              <div>
                <span className="eyebrow">{t.herbarium}</span>
                <h2>{t.grimoire}</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => void refreshAll()} aria-label={t.refresh}>
                <RefreshCcw size={18} />
              </button>
            </div>

            {libraryError ? <p className="notice">{libraryError}</p> : null}

            <section className="remedy-finder" aria-label={t.remedySearchAria}>
              <div className="remedy-copy">
                <span className="eyebrow">{t.remedyFinder}</span>
                <h3>{t.smartIndex}</h3>
                <p>
                  {activeRemedyIndex.indexReady
                    ? t.coverageSummary(coveredRemedyCount, activeRemedyIndex.topics.length, activeRemedyIndex.totalSources)
                    : t.coveragePending}
                </p>
                {remedyError ? <p className="remedy-error">{remedyError}</p> : null}
                <button
                  className="mobile-index-toggle"
                  type="button"
                  aria-controls="remedy-index-menu"
                  aria-expanded={isMobileIndexOpen}
                  aria-label={isMobileIndexOpen ? t.closeIndex : t.openIndex}
                  title={isMobileIndexOpen ? t.closeIndex : t.openIndex}
                  onClick={() => setIsMobileIndexOpen((isOpen) => !isOpen)}
                >
                  {isMobileIndexOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                </button>
              </div>

              <div
                className={isMobileIndexOpen ? "remedy-menu is-open" : "remedy-menu"}
                id="remedy-index-menu"
              >
                <div className="remedy-tools">
                <label className="remedy-search" htmlFor="remedy-search">
                  <Search size={15} />
                  <input
                    id="remedy-search"
                    type="search"
                    value={remedySearch}
                    onChange={(event) => setRemedySearch(event.target.value)}
                    placeholder={t.searchPlaceholder}
                  />
                </label>

                <div className="remedy-filters" aria-label={t.familyFilters}>
                  <button
                    className={selectedFamily === "all" ? "remedy-family is-selected" : "remedy-family"}
                    type="button"
                    onClick={() => setSelectedFamily("all")}
                  >
                    {t.all}
                    <span>{coveredRemedyCount}</span>
                  </button>
                  {activeRemedyIndex.families.map((family) => (
                    <button
                      className={selectedFamily === family.id ? "remedy-family is-selected" : "remedy-family"}
                      key={family.id}
                      type="button"
                      onClick={() => setSelectedFamily(family.id)}
                      disabled={family.coveredTopicCount === 0 && activeRemedyIndex.indexReady}
                    >
                      {family.label}
                      <span>{family.coveredTopicCount}</span>
                    </button>
                  ))}
                </div>
              </div>

                <div className="remedy-list">
                {filteredRemedyTopics.length > 0 ? (
                  filteredRemedyTopics.map((topic) => (
                    <button
                      className={`remedy-button coverage-${topic.coverage}`}
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setIsMobileIndexOpen(false);
                        void ask(undefined, topic.question, `${t.findRemedyPrefix}: ${topic.label}`);
                      }}
                      disabled={
                        isAsking ||
                        !library?.openaiReady ||
                        !library?.indexReady ||
                        topic.coverage === "absente"
                      }
                    >
                      <Sprout size={16} />
                      <span>
                        <strong>{topic.label}</strong>
                        <small>{topic.hint}</small>
                        <em>
                          {topic.coverage === "absente"
                            ? t.noLead
                            : t.fragmentsSources(topic.chunkCount, topic.sourceCount)}
                        </em>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="remedy-empty">{t.emptyFilter}</p>
                )}
                </div>
              </div>
            </section>

            <div className="sealed-status" aria-label={t.sealStatusAria}>
              <span className={library?.indexReady ? "seal is-ready" : "seal"} />
              <p>{library?.indexReady ? t.sealReady : t.sealMissing}</p>
            </div>
          </section>

          <section className="book-page right-page" aria-label={t.conversationAria}>
            <div className="page-heading">
              <div>
                <span className="eyebrow">{t.oracle}</span>
                <h2>{t.questions}</h2>
              </div>
              <button className="icon-button" type="button" onClick={clearThread} aria-label={t.clear}>
                <Sparkles size={18} />
              </button>
            </div>

            <div className="thread" ref={threadRef} aria-live="polite">
              {messages.length === 0 ? (
                <div className="empty-state">
                  <BookOpen size={32} />
                  <p>{t.emptyState}</p>
                </div>
              ) : (
                messages.map((message) => <ChatMessage key={message.id} message={message} />)
              )}

              {isAsking ? (
                <div className="message assistant-message">
                  <span className="avatar">
                    <Bot size={17} />
                  </span>
                  <div className="message-body loading-line">
                    <Loader2 size={17} className="spin" />
                    {t.loading}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="seed-row" aria-label={t.quickQuestions}>
              {t.questionSeeds.map((seed) => (
                <button key={seed} type="button" onClick={() => void ask(undefined, seed)}>
                  <Sprout size={15} />
                  <span>{seed}</span>
                </button>
              ))}
            </div>

            <form className="ask-form" onSubmit={(event) => void ask(event)}>
              <label htmlFor="question">{t.botanicalQuestion}</label>
              <div className="ask-box">
                <Search size={18} />
                <textarea
                  id="question"
                  value={question}
                  rows={3}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder={t.askPlaceholder}
                />
                <button type="submit" disabled={isAsking || question.trim().length === 0}>
                  {isAsking ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
                  <span>{t.askButton}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <article className={`message ${isUser ? "user-message" : "assistant-message"}`}>
      <span className="avatar">{isUser ? <UserRound size={17} /> : <Bot size={17} />}</span>
      <div className="message-body">
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <div className="message-markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ children, href }) => (
                  <a href={href} target="_blank" rel="noreferrer">
                    {children}
                  </a>
                )
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </article>
  );
}

function StatusPill({ active, label }: { active: boolean; label: string }) {
  return <span className={`status-pill ${active ? "is-active" : ""}`}>{label}</span>;
}

function detectLanguage(): Language {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (isLanguage(savedLanguage)) {
    return savedLanguage;
  }

  return "en";
}

function messageStorageKey(language: Language): string {
  return `${LEGACY_STORAGE_KEY}.${language}`;
}

function loadMessages(language: Language): Message[] {
  try {
    const raw = localStorage.getItem(messageStorageKey(language)) ?? (
      language === "fr" ? localStorage.getItem(LEGACY_STORAGE_KEY) : null
    );
    return raw ? (JSON.parse(raw) as Message[]) : [];
  } catch {
    return [];
  }
}

function localizeRemedyIndex(index: RemedyIndex, language: Language): RemedyIndex {
  return {
    ...index,
    families: index.families.map((family) => ({
      ...family,
      label: familyLabels[language][family.id] ?? family.label
    })),
    topics: index.topics.map((topic) => {
      const translation = language === "en" ? topicTranslations[topic.id] : null;
      if (!translation) {
        return topic;
      }

      return {
        ...topic,
        label: translation.label,
        hint: translation.hint,
        question: translation.question,
        terms: [...topic.terms, ...translation.terms]
      };
    })
  };
}

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export default App;
