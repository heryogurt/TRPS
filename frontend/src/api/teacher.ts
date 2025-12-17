export type TeacherResultRow = {
    id: number;
    user_id: number;
    first_name: string;
    second_name: string;
    surname?: string | null;
    group_code?: string | null;

    topic: "search" | "insert" | "delete";
    score: number;
    max_score: number;
    passed: boolean;
    created_at: string;
};

export async function fetchTeacherResults(
    topic?: string,
    group?: string,
    student?: string
): Promise<TeacherResultRow[]> {
    const params = new URLSearchParams();
    if (topic) params.append("topic", topic);
    if (group) params.append("group", group);
    if (student) params.append("student", student);

    const res = await fetch(`/api/teacher/results?${params.toString()}`);
    if (!res.ok) {
        throw new Error(`Ошибка запроса: ${res.status}`);
    }
    return res.json();
}