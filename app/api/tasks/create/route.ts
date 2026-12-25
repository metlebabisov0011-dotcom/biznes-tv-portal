import { NextResponse } from 'next/server';
import { query } from '../../../config/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, description, assignedTo } = body; // assignedTo - iştirakçıların ID siyahısı (array)

        if (!title || !assignedTo || !Array.isArray(assignedTo) || assignedTo.length === 0) {
            return NextResponse.json({ error: "Başlıq və iştirakçılar mütləq daxil edilməlidir!" }, { status: 400 });
        }

        // 1. Tapşırığı `tasks` cədvəlinə əlavə edirik
        const taskResult = await query(
            `INSERT INTO tasks (title, description, general_status) VALUES ($1, $2, 'İCRADA') RETURNING id`,
            [title, description]
        );

        const taskId = taskResult.rows[0].id;

        // 2. Hər bir iştirakçını `task_participants` cədvəlinə bağlayırıq
        for (const employeeId of assignedTo) {
            await query(
                `INSERT INTO task_participants (task_id, employee_id, individual_status) VALUES ($1, $2, 'İCRADA')`,
                [taskId, employeeId]
            );
        }

        return NextResponse.json({
            success: true,
            message: "Tapşırıq uğurla yaradıldı və iştirakçılar təyin edildi",
            taskId
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Server xətası baş verdi" }, { status: 500 });
    }
}