import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { calculationHistory } from '@/db/schema';
import { desc, eq, and } from 'drizzle-orm';
import { z } from 'zod';

// Schema for validating history creation requests
const createHistorySchema = z.object({
  expression: z.string().min(1).max(500),
  result: z.string().min(1).max(100),
  mode: z.enum(['DEG', 'RAD']),
});

// GET /api/history - Fetch user's calculation history
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = (page - 1) * limit;

    const history = await db
      .select()
      .from(calculationHistory)
      .where(eq(calculationHistory.userId, session.user.id))
      .orderBy(desc(calculationHistory.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      history,
      pagination: {
        page,
        limit,
        hasMore: history.length === limit,
      },
    });
  } catch (error) {
    console.error('Error fetching calculation history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch history' },
      { status: 500 }
    );
  }
}

// POST /api/history - Save new calculation
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { expression, result, mode } = createHistorySchema.parse(body);

    const [newEntry] = await db
      .insert(calculationHistory)
      .values({
        userId: session.user.id,
        expression,
        result,
        mode,
      })
      .returning();

    return NextResponse.json(newEntry, { status: 201 });
  } catch (error) {
    console.error('Error saving calculation:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to save calculation' },
      { status: 500 }
    );
  }
}

// DELETE /api/history - Clear all history for user
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      // Delete specific calculation
      const [deletedEntry] = await db
        .delete(calculationHistory)
        .where(
          and(
            eq(calculationHistory.id, id),
            eq(calculationHistory.userId, session.user.id)
          )
        )
        .returning();

      if (!deletedEntry) {
        return NextResponse.json(
          { error: 'Calculation not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ message: 'Calculation deleted successfully' });
    } else {
      // Clear all history
      await db
        .delete(calculationHistory)
        .where(eq(calculationHistory.userId, session.user.id));

      return NextResponse.json({ message: 'History cleared successfully' });
    }
  } catch (error) {
    console.error('Error deleting calculation history:', error);
    return NextResponse.json(
      { error: 'Failed to delete history' },
      { status: 500 }
    );
  }
}