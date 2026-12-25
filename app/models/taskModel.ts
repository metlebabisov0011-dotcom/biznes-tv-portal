// Tapşırıq və çoxiştirakçılı status yoxlaması üçün model
export interface TaskParticipant {
    employee_id: string;
    individual_status: 'İCRADA' | 'HAZIRDIR' | 'GÖZLƏMƏDƏ';
}

export function checkGeneralTaskStatus(participants: TaskParticipant[]): string {
    const allReady = participants.every(p => p.individual_status === 'HAZIRDIR');
    return allReady ? 'YOXLAMADA' : 'İCRADA';
}