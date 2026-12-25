import { NextResponse } from 'next/server';
import { updateParticipantStatus } from '../../../controllers/taskController';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { taskId, employeeId, status } = body;

        if (!taskId || !employeeId || !status) {
            return NextResponse.json({ error: "Eksik parametrlər var!" }, { status: 400 });
        }

        const result = await updateParticipantStatus(taskId, employeeId, status);

        return NextResponse.json({ 
            success: true, 
            message: "Status uğurla yeniləndi", 
            data: result 
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Server xətası baş verdi" }, { status: 500 });
    }
}