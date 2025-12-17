import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {Table, Typography, Select, Input, Space, Tag, Spin, Alert, Button} from "antd";
import type {ColumnsType} from "antd/es/table";
import {fetchTeacherResults} from "../api/teacher";
import type {TeacherResultRow} from "../api/teacher";
import {isLoggedIn, getCurrentUser} from "../utils/auth";

const {Title, Text} = Typography;
const {Option} = Select;

export default function TeacherResultsPage() {
    const navigate = useNavigate();

    const [data, setData] = useState<TeacherResultRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [topicFilter, setTopicFilter] = useState<string | undefined>(undefined);
    const [groupFilter, setGroupFilter] = useState<string>("");
    const [studentFilter, setStudentFilter] = useState<string>("");

    // проверка роли
    const user = getCurrentUser();
    if (!isLoggedIn() || !user || user.role !== "teacher") {
        return (
            <div style={{maxWidth: 900, margin: "40px auto"}}>
                <Alert
                    type="warning"
                    message="Доступ ограничен"
                    description="Страница доступна только преподавателям. Войдите под учетной записью преподавателя."
                    showIcon
                />
                <Button style={{marginTop: 16}} onClick={() => navigate("/login")}>
                    На страницу входа
                </Button>
            </div>
        );
    }

    const loadData = () => {
        setLoading(true);
        setError(null);
        fetchTeacherResults(topicFilter, groupFilter || undefined, studentFilter || undefined)
            .then((rows: TeacherResultRow[]) => setData(rows))
            .catch((e: unknown) => {
                if (e instanceof Error) setError(e.message);
                else setError("Не удалось загрузить результаты");
            })
            .finally(() => setLoading(false));
    };
    const handleAllowRetake = async (row: TeacherResultRow) => {
        // пересдачу даём только тем, кто НЕ сдал
        if (row.passed) return;

        try {
            const res = await fetch("/api/teacher/allow_retake", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    result_id: row.id,      // или user_id + topic, как решим на бэке
                }),
            });

            if (!res.ok) {
                const errText = await res.text();
                throw new Error(errText || "Не удалось разрешить пересдачу");
            }

            // после удачи — просто обновляем таблицу
            loadData();
        } catch (e: any) {
            setError(e.message || "Ошибка при разрешении пересдачи");
        }
    };

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [topicFilter, groupFilter, studentFilter]);

    const columns: ColumnsType<TeacherResultRow> = [
        {
            title: "Студент",
            dataIndex: "user_id",
            key: "student",
            render: (_, row) => (
                <div>
                    <Text strong>
                        {row.second_name} {row.first_name} {row.surname ?? ""}
                    </Text>
                    <div style={{fontSize: 12, color: "#888"}}>
                        Группа: {row.group_code ?? "—"}
                    </div>
                </div>
            ),
            sorter: (a, b) => (a.second_name + a.first_name).localeCompare(b.second_name + b.first_name),
        },
        {
            title: "Тема",
            dataIndex: "topic",
            key: "topic",
            render: (value: string) => {
                if (value === "search") return "Поиск";
                if (value === "insert") return "Вставка";
                if (value === "delete") return "Удаление";
                return value;
            },
            filters: [
                {text: "Поиск", value: "search"},
                {text: "Вставка", value: "insert"},
                {text: "Удаление", value: "delete"},
            ],
            onFilter: (val, record) => record.topic === val,
        },
        {
            title: "Баллы",
            dataIndex: "score",
            key: "score",
            render: (_: any, row) => (
                <span>
                    {row.score} / {row.max_score}
                </span>
            ),
            sorter: (a, b) => a.score - b.score,
        },
        {
            title: "Статус",
            dataIndex: "passed",
            key: "passed",
            render: (passed: boolean) =>
                passed ? <Tag color="green">Сдал</Tag> : <Tag color="red">Не сдал</Tag>,
            filters: [
                {text: "Сдал", value: "true"},
                {text: "Не сдал", value: "false"},
            ],
            onFilter: (val, record) =>
                (val === "true" && record.passed) || (val === "false" && !record.passed),
        },
        {
            title: "Дата прохождения",
            dataIndex: "created_at",
            key: "created_at",
            render: (val: string) => new Date(val).toLocaleString(),
            sorter: (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        },
        {
            title: "Действия",
            key: "actions",
            render: (_, row) => {
                if (row.passed) {
                    return <Text type="secondary">Тест уже сдан</Text>;
                }

                return (
                    <Button
                        size="small"
                        onClick={() => handleAllowRetake(row)}
                    >
                        Разрешить пересдачу
                    </Button>
                );
            },
        },
    ];

    return (
        <div style={{maxWidth: 1000, margin: "24px auto"}}>
            <Title level={2} style={{marginBottom: 16}}>
                Результаты тестов студентов
            </Title>

            <Space style={{marginBottom: 16}} wrap>
                <span>Тема:</span>
                <Select
                    allowClear
                    style={{width: 160}}
                    placeholder="Все темы"
                    value={topicFilter}
                    onChange={(val) => setTopicFilter(val || undefined)}
                >
                    <Option value="search">Поиск</Option>
                    <Option value="insert">Вставка</Option>
                    <Option value="delete">Удаление</Option>
                </Select>

                <span>Группа:</span>
                <Input
                    placeholder="Например: ИУ6-32Б"
                    style={{width: 180}}
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                />

                <span>Студент:</span>
                <Input
                    placeholder="Фамилия или имя"
                    style={{width: 200}}
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                />

                <Button onClick={loadData} disabled={loading}>
                    Обновить
                </Button>
            </Space>

            {error && (
                <Alert
                    type="error"
                    message="Ошибка загрузки"
                    description={error}
                    showIcon
                    style={{marginBottom: 12}}
                />
            )}

            {loading ? (
                <div style={{textAlign: "center", marginTop: 40}}>
                    <Spin/>
                </div>
            ) : (
                <Table
                    rowKey="id"
                    dataSource={data}
                    columns={columns}
                    pagination={{pageSize: 10}}
                />
            )}
        </div>
    );
}