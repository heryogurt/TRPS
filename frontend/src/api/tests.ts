import { getCurrentUser } from "../utils/auth";
export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'single' | 'multi';

export interface TestAnswer {
    id: number;
    text: string;
}

export interface TestQuestion {
    id: number;
    text: string;
    type: QuestionType;
    difficulty: Difficulty;
    answers: TestAnswer[];
}

export interface TestResponse {
    topic: string;
    test_id: number;
    count: number;
    questions: TestQuestion[];
}

export async function fetchTest(topic: string): Promise<TestResponse> {
    const user = getCurrentUser();
    if (!user) {
        throw new Error("Чтобы пройти тест, войдите в систему.");
    }

    const res = await fetch(`/api/tests/${topic}?user_id=${user.id}`);

    if (!res.ok) {
        let msg = "Не удалось загрузить тест";
        try {
            const data = await res.json();
            if (data && data.detail) msg = data.detail;
        } catch (e) {
        }
        throw new Error(msg);
    }

    return res.json();
}