import { NextResponse } from 'next/server';
import { query } from '../../config/db';

// Bütün tapşırıqları və onların iştirakçılarını çəkmək üçün GET sorğusu
export async function GET() {
    try {
        const tasksResult = await query(`
            SELECT t.*, 
                   json_agg(
                       json_build_object(
                           'employee_id', tp.employee_id, 
                           'individual_status', tp.individual_status
                       )
                   ) as participants
            FROM tasks t
            LEFT JOIN task_participants tp ON t.id = tp.task_id
            GROUP BY t.id
            ORDER BY t.created_at DESC
        `);

        return NextResponse.json({
            success: true,
            data: tasksResult.rows
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Baza xətası baş verdi" }, { status: 500 });
    }
}