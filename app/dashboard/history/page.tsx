/**
 * Chat History
 * Placeholder page so the "Chat History" sidebar item has a valid
 * destination. UI only — no data, no backend. (Not in the original
 * folder spec; added to avoid a dead sidebar link.)
 */

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { History, Plus } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ChatHistoryPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchHistory();
  }, []);
  
  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/chathistory");
      const data = await response.json();
  
      console.log("History:", data);
  
      setConversations(data);
    } catch (error) {
      console.error(error);
    }
  };

  const openConversation = (conversationId: string) => {
    router.push(`/dashboard?conversationId=${conversationId}`);
  };


  return (
    <div className="mx-auto min-h-screen w-full max-w-4xl px-6 py-10 lg:px-10">
      <PageHeader
        title="Chat History"
        subtitle="Your past conversations with NeSy will appear here."
      />

      {conversations.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-dashed border-nesy-accent/40 bg-nesy-accent/5 p-10"
        >
          <h3 className="text-lg font-semibold text-nesy-surface">
            No history yet
          </h3>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => openConversation(conversation.id)}
              className="cursor-pointer rounded-2xl border border-nesy-accent/20 bg-nesy-accent/10 p-5 transition hover:bg-nesy-accent/20"
            >
              <p className="text-white font-semibold truncate">
                {conversation.title}
              </p>
        
              <p className="text-sm text-gray-400">
                Started:{" "}
                {new Date(conversation.started_at).toLocaleString()}
              </p>
        
              <p className="text-sm text-gray-400">
                Last Activity:{" "}
                {new Date(conversation.last_message_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
