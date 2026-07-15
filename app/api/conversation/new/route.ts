import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createNewConversationForUser } from "@/lib/services/conversation-service";

export async function POST() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await createNewConversationForUser(session.id);

    if (error || !data) {
      return NextResponse.json(
        { error: "Failed to create conversation" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      conversationId: data.id,
      messages: [],
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}