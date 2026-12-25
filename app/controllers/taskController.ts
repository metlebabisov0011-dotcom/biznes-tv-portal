import { query } from '../config/db';

// Çoxiştirakçılı tapşırıq statusunun yenilənməsi məntiqi
export async function updateParticipantStatus(taskId: string, employeeId: string, status: 'İCRADA' | 'HAZIRDIR') {
    // 1. İştirakçının fərdi statusunu yenilə
    await query(
        `UPDATE task_participants SET individual_status = $1 WHERE task_id = $2 AND employee_id = $3`,
        [status, taskId, employeeId]
    );

    // 2. Bütün iştirakçıların statusunu yoxla
    const result = await query(
        `SELECT individual_status FROM task_participants WHERE task_id = $1`,
        [taskId]
    );

    const participants = result.rows;
    const allReady = participants.every(p => p.individual_status === 'HAZIRDIR');

    // 3. Əgər hamısı hazırdırsa, ümumi statusu "YOXLAMADA" et, əks halda "İCRADA" qalsın
    const generalStatus = allReady ? 'YOXLAMADA' : 'İCRADA';

    await query(
        `UPDATE tasks SET general_status = $1 WHERE id = $2`,
        [generalStatus, taskId]
    );

    return { taskId, generalStatus };
}