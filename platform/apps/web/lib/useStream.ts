"use client";

import { useState, useCallback, useRef } from "react";
import { streamChat, RateLimitError, SourceNode, type AnswerEvent, type ConversationDetail } from "./api";
import { track } from "./track";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceNode[];
  suggestedQuestions?: string[];
  isStreaming?: boolean;
  /** while streaming: what Sadhak is doing before (or after) the words appear */
  stage?: "searching" | "writing" | "checking";
  /** the question this answer replies to, sent with feedback on it */
  question?: string;
  sessionId?: string;
  isRateLimit?: boolean;  // true when this message is a rate-limit notice
}

export function useStreamChat(sessionIdRef: React.MutableRefObject<string | undefined>) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Synchronous in-flight lock. `isLoading` state only updates on the next
  // render, so two calls in the same tick (React Strict Mode re-running an
  // effect, double-click, Enter + click) would both pass a state check.
  const inFlightRef = useRef(false);

  const sendMessage = useCallback(
    async (question: string) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: question,
      };

      const assistantId = `assistant-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        isStreaming: true,
        stage: "searching",
        question,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);
      setError(null);
      track("sadhak_asked");

      const patch = (p: Partial<ChatMessage>) =>
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, ...p } : m)));

      let answered = false;
      try {
        await streamChat(question, sessionIdRef.current, (e: AnswerEvent) => {
          if (e.type === "status") patch({ stage: e.stage });
          else if (e.type === "text") patch({ content: e.text });
          else if (e.type === "answer") {
            answered = true;
            // The server picks the id for a new conversation (and replaces a stale one); keep using it.
            sessionIdRef.current = e.session_id;
            patch({ content: e.answer, sources: e.sources, isStreaming: false, stage: undefined });
          } else if (e.type === "suggested") patch({ suggestedQuestions: e.questions });
        });
        if (!answered) throw new Error("The answer was cut off");
      } catch (err) {
        if (answered) {
          // Only the follow-up suggestions were lost; the answer itself arrived whole.
        } else if (err instanceof RateLimitError) {
          // Replace the blank assistant bubble with the rate-limit notice
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: err.message,
                    isStreaming: false,
                    stage: undefined,
                    isRateLimit: true,
                  }
                : m
            )
          );
        } else {
          const errMsg = err instanceof Error ? err.message : "Unknown error";
          setError(errMsg);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: "I apologize — there was an error processing your question. Please try again.",
                    isStreaming: false,
                    stage: undefined,
                  }
                : m
            )
          );
        }
      } finally {
        inFlightRef.current = false;
        setIsLoading(false);
      }
    },
    [sessionIdRef]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  /** Show a saved conversation and continue it. */
  const loadConversation = useCallback(
    (convo: ConversationDetail) => {
      sessionIdRef.current = convo.id;
      setError(null);
      setMessages(
        convo.turns.flatMap((turn, i): ChatMessage[] => [
          { id: `user-${convo.id}-${i}`, role: "user", content: turn.q },
          {
            id: `assistant-${convo.id}-${i}`,
            role: "assistant",
            content: turn.a,
            sources: turn.sources,
            suggestedQuestions: turn.suggested,
          },
        ])
      );
    },
    [sessionIdRef]
  );

  /** Start over: the next question opens a new conversation. */
  const newChat = useCallback(
    (sessionId?: string) => {
      sessionIdRef.current = sessionId;
      setMessages([]);
      setError(null);
    },
    [sessionIdRef]
  );

  return { messages, isLoading, error, sendMessage, clearChat, loadConversation, newChat };
}
