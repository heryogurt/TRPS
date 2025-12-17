// frontend/src/pages/TestPage.tsx
import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {Card, Typography, Spin, Alert, Radio, Checkbox, Button, Space, Tag, Modal} from "antd";
import type {TestQuestion} from "../api/tests";

const {Title, Paragraph, Text} = Typography;

type AnswersState = {
    [questionId: number]: number[]; // массив id ответов (и для single, и для multi)
};

function difficultyTag(diff: string) {
    switch (diff) {
        case "easy":
            return <Tag color="green">Лёгкий</Tag>;
        case "medium":
            return <Tag color="gold">Средний</Tag>;
        case "hard":
            return <Tag color="red">Сложный</Tag>;
        default:
            return null;
    }
}

export default function TestPage() {
    const {topic} = useParams<{ topic: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [questions, setQuestions] = useState<TestQuestion[]>([]);
    const [questionIds, setQuestionIds] = useState<number[]>([]);
    const [answers, setAnswers] = useState<AnswersState>({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState<number | null>(null);
    const [maxScore, setMaxScore] = useState<number | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const [blockReason, setBlockReason] = useState<string | null>(null);
    const [prevResult, setPrevResult] = useState<any | null>(null);

    useEffect(() => {
        if (!topic) return;
        setLoading(true);
        setError(null);

        (async () => {
            try {
                // если студент уже проходил этот тест — блокируем повторную попытку
                const userRaw = localStorage.getItem("user");
                const user = userRaw ? JSON.parse(userRaw) : null;
                const role = user?.role ?? user?.user_role ?? user?.userRole;
                const uid = user?.id ?? user?.user_id ?? user?.userId;

                if (role === "student" && uid) {
                    try {
                        const rRes = await fetch(`/api/student/results?user_id=${uid}`);
                        if (rRes.ok) {
                            const rData = await rRes.json();
                            const resultsArr = rData.results || rData.items || rData || [];
                            const prev = resultsArr.find((x: any) => {
                                const t = (x.topic || x.topic_type || x.topicType || "").toLowerCase();
                                return t === topic;
                            });
                            if (prev) {
                                setPrevResult(prev);
                                setBlocked(true);
                                setBlockReason("Вы уже проходили этот тест. Повторная попытка будет доступна только после разрешения преподавателя.");
                                setLoading(false);
                                return;
                            }
                        }
                    } catch {
                        // если проверка не удалась — не блокируем, просто продолжаем
                    }
                }

                setPrevResult(null);

                if (!uid) {
                    throw new Error("Чтобы пройти тест, войдите в систему.");
                }

                const res = await fetch(`/api/tests/${topic}?user_id=${uid}`);
                if (!res.ok) {
                    throw new Error(`Ошибка загрузки теста (${res.status})`);
                }
                const data = await res.json();

                setBlocked(false);
                setBlockReason(null);

                setQuestions(data.questions || []);
                const ids: number[] = data.question_ids || data.questionIds || (data.questions || []).map((q: any) => q.id);
                setQuestionIds(ids);

                setAnswers({});
                setSubmitted(false);
                setScore(null);
                setMaxScore(null);
            } catch (e: any) {
                console.error(e);
                setError(e?.message || "Не удалось загрузить тест");
            } finally {
                setLoading(false);
            }
        })();
    }, [topic]);

    const handleSingleChange = (qId: number, value: number) => {
        setAnswers((prev) => ({
            ...prev,
            [qId]: [value],
        }));
    };

    const handleMultiChange = (qId: number, values: (string | number)[]) => {
        setAnswers((prev) => ({
            ...prev,
            [qId]: values.map((v) => Number(v)),
        }));
    };
    const renderUserAnswer = (q: TestQuestion) => {
        const chosenIds = answers[q.id] || [];
        if (chosenIds.length === 0) return null;
        const chosenTexts = q.answers
            .filter(a => chosenIds.includes(Number(a.id)))
            .map(a => a.text);

        return (
            <Paragraph type="secondary" style={{marginTop: 8, marginBottom: 0}}>
                <Text strong>Ваш ответ:</Text> {chosenTexts.join(", ")}
            </Paragraph>
        );
    };

    // подтверждённая отправка
    const doSubmit = async () => {
        console.log("doSubmit start, answers:", answers);
        console.log("questions payload:", questions);
        console.log("questionIds:", questionIds);

        const notAnswered = questions.filter(q => !answers[q.id] || answers[q.id].length === 0);
        if (notAnswered.length > 0) {
            Modal.warning({
                title: "Не все вопросы отмечены",
                content: "Ответьте на все вопросы, пожалуйста."
            });
            return;
        }

        const userRaw = localStorage.getItem("user");
        const user = userRaw ? JSON.parse(userRaw) : null;
        if (!user?.id) {
            Modal.info({
                title: "Нужно войти",
                content: "Чтобы отправить тест, пожалуйста, авторизуйтесь.",
            });
            return;
        }

        try {
            const res = await fetch(`/api/tests/${topic}/submit`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    user_id: user.id,
                    answers,
                    question_ids: questionIds.length ? questionIds : questions.map(q => q.id),
                }),
            });

            if (!res.ok) throw new Error("Не удалось отправить тест");

            const result = await res.json();

            setScore(result.score);
            setMaxScore(result.max_score);
            setSubmitted(true);

            console.log("Результат с бэка:", result);
        } catch (e: any) {
            console.error(e);
            Modal.error({
                title: "Ошибка при отправке",
                content: e?.message || "Не удалось проверить ответы",
            });
        }
    };

    // вызывается при клике — сначала открываем подтверждение
    const handleSubmit = () => {
        if (blocked) return;
        if (submitted && score !== null && maxScore !== null && score >= 6) return;
        setConfirmOpen(true);
    };

    if (!topic) {
        return <Alert type="error" message="Тема теста не указана"/>;
    }

    if (loading) {
        return (
            <div style={{display: "flex", justifyContent: "center", marginTop: 40}}>
                <Spin tip="Загрузка теста..."/>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{maxWidth: 900, margin: "40px auto"}}>
                <Alert
                    type="error"
                    message="Ошибка"
                    description={error}
                    showIcon
                />
                <Button style={{marginTop: 16}} onClick={() => navigate(-1)}>
                    Назад
                </Button>
            </div>
        );
    }

    if (blocked) {
        return (
            <div style={{maxWidth: 900, margin: "24px auto"}}>
                <Alert
                    type="warning"
                    message="Тест недоступен"
                    description={blockReason || "Вы уже проходили этот тест."}
                    showIcon
                />

                {prevResult && (
                    <Card style={{marginTop: 16}} size="small" title="Ваша прошлая попытка">
                        <div>
                            <b>Тема:</b> {topic === "search" ? "Поиск" : topic === "insert" ? "Вставка" : topic === "delete" ? "Удаление" : topic}
                        </div>
                        {typeof prevResult.score === "number" && typeof prevResult.max_score === "number" && (
                            <div>
                                <b>Результат:</b> {prevResult.score} / {prevResult.max_score} {prevResult.passed ? "— пройдено" : "— не пройдено"}
                            </div>
                        )}
                        {prevResult.created_at && (
                            <div><b>Дата прохождения:</b> {new Date(prevResult.created_at).toLocaleString()}</div>
                        )}
                    </Card>
                )}

                <Button style={{marginTop: 16}} onClick={() => navigate(-1)}>
                    Назад
                </Button>
            </div>
        );
    }

    return (
        <div style={{maxWidth: 900, margin: "24px auto"}}>
            <Card>
                <Space direction="vertical" size="middle" style={{width: "100%"}}>
                    <Title level={2} style={{marginBottom: 0}}>
                        Тест по
                        теме: {topic === "search" ? "Поиск" : topic === "insert" ? "Вставка" : topic === "delete" ? "Удаление" : topic}
                    </Title>
                    <Paragraph type="secondary" style={{marginBottom: 0}}>
                        Вам будет предложено до 10 вопросов (4 лёгких, 4 средних и 2 сложных). Проходной балл — 6/10.
                    </Paragraph>

                    <Modal
                        open={confirmOpen}
                        title="Вы уверены, что хотите отправить ответы?"
                        okText="Отправить"
                        cancelText="Отмена"
                        onOk={() => {
                            setConfirmOpen(false);
                            doSubmit();
                        }}
                        onCancel={() => setConfirmOpen(false)}
                    >
                        <p>После отправки изменить ответы будет невозможно.</p>
                    </Modal>

                    {submitted && (
                        <Alert
                            type={score !== null && maxScore !== null && score >= 6 ? "success" : "warning"}
                            message={
                                score !== null && maxScore !== null
                                    ? `Ваш результат: ${score} / ${maxScore}`
                                    : "Ответы отправлены"
                            }
                            description={
                                score !== null && maxScore !== null
                                    ? (
                                        score >= 6
                                            ? "Тест пройден! Проходной балл — 6."
                                            : "Тест не пройден. Проходной балл — 6."
                                    )
                                    : "Ответы отправлены"
                            }
                            showIcon
                        />
                    )}

                    <div style={{display: "flex", flexDirection: "column", gap: 16, marginTop: 8}}>
                        {questions.map((q, index) => (
                            <Card
                                key={q.id}
                                size="small"
                                style={{borderRadius: 8}}
                                title={
                                    <Space>
                                        <Text strong>Вопрос {index + 1}.</Text>
                                        {difficultyTag(q.difficulty)}
                                    </Space>
                                }
                            >
                                <Paragraph style={{textAlign: "justify"}}>{q.text}</Paragraph>

                                {q.type === "single" ? (
                                    <Radio.Group
                                        style={{display: "flex", flexDirection: "column", gap: 8, marginTop: 8}}
                                        value={answers[q.id]?.[0] ?? null}
                                        onChange={(e) => handleSingleChange(q.id, Number(e.target.value))}
                                        disabled={submitted}
                                    >
                                        {q.answers.map((a) => (
                                            <Radio key={a.id} value={a.id}>
                                                {a.text}
                                            </Radio>
                                        ))}
                                    </Radio.Group>
                                ) : (
                                    <Checkbox.Group
                                        style={{display: "flex", flexDirection: "column", gap: 8, marginTop: 8}}
                                        value={answers[q.id] ?? []}
                                        onChange={(vals) => handleMultiChange(q.id, vals as (string | number)[])}
                                        disabled={submitted}
                                    >
                                        {q.answers.map((a) => (
                                            <Checkbox key={a.id} value={a.id}>
                                                {a.text}
                                            </Checkbox>
                                        ))}
                                    </Checkbox.Group>
                                )}

                                {submitted && renderUserAnswer(q)}
                            </Card>
                        ))}
                    </div>

                    <div style={{display: "flex", justifyContent: "space-between", marginTop: 16}}>
                        <Button onClick={() => navigate(-1)}>Назад</Button>
                        <Button
                            type="primary"
                            onClick={handleSubmit}
                            disabled={blocked || (submitted && score !== null && maxScore !== null && score >= 6)}
                        >
                            Отправить ответы
                        </Button>
                    </div>
                </Space>
            </Card>
        </div>
    );
}
