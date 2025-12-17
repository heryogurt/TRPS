import {useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {Alert, Button, Card, Form, Input, Typography} from "antd";

const {Title, Text} = Typography;

type Role = "student" | "teacher";

export default function SigninPage() {
    const params = useParams();
    const role = (params.role as Role) || "student";
    const navigate = useNavigate();
    const [form] = Form.useForm();

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const isStudent = role === "student";
    const title = isStudent ? "Регистрация студента" : "Регистрация преподавателя";

    const onFinish = async (values: any) => {
        setError(null);
        setSuccess(null);
        setLoading(true);

        try {
            const url =
                role === "student"
                    ? "/api/auth/register/student"
                    : "/api/auth/register/teacher";

            const body: any = {
                first_name: values.first_name,
                second_name: values.second_name,
                email: values.email,
                password: values.password,
            };

            if (isStudent) {
                body.group_code = values.group_code;
            } else {
                body.surname = values.surname;
                body.invite_code = values.invite_code;
            }

            const res = await fetch(url, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const ct = res.headers.get("content-type") || "";

                if (ct.includes("application/json")) {
                    const data: any = await res.json().catch(() => null);
                    const detail = data && typeof data.detail === "string" ? data.detail : null;

                    if (detail) {
                        if (!isStudent && res.status === 403) {
                            form.setFields([{ name: "invite_code", errors: [detail] }]);
                        }
                        throw new Error(detail);
                    }
                }

                const text = await res.text().catch(() => "");
                throw new Error(text || "Ошибка регистрации");
            }

            setSuccess("Регистрация успешна! Теперь можете войти.");
        } catch (err: any) {
            setError(err.message || "Ошибка регистрации");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                padding: "40px 16px",
            }}
        >
            <Card style={{width: 520}}>
                <Title level={2} style={{textAlign: "center", marginBottom: 16}}>
                    {title}
                </Title>

                <Text
                    type="secondary"
                    style={{display: "block", textAlign: "center", marginBottom: 24}}
                >
                    {isStudent
                        ? "Заполните данные для создания аккаунта."
                        : "Регистрация преподавателя доступна только по приглашению (нужен код)."}
                </Text>

                {error && (
                    <Alert
                        type="error"
                        message={error}
                        showIcon
                        style={{marginBottom: 16}}
                    />
                )}

                {success && (
                    <Alert
                        type="success"
                        message={success}
                        showIcon
                        style={{marginBottom: 16}}
                    />
                )}

                <Form form={form} layout="vertical" onFinish={onFinish} autoComplete="off">
                    <Form.Item
                        label="Имя"
                        name="first_name"
                        rules={[{required: true, message: "Введите имя"}]}
                    >
                        <Input placeholder="Иван"/>
                    </Form.Item>

                    <Form.Item
                        label="Фамилия"
                        name="second_name"
                        rules={[{required: true, message: "Введите фамилию"}]}
                    >
                        <Input placeholder="Иванов"/>
                    </Form.Item>

                    {!isStudent && (
                        <Form.Item
                            label="Отчество"
                            name="surname"
                            rules={[{required: true, message: "Введите отчество"}]}
                        >
                            <Input placeholder="Иванович"/>
                        </Form.Item>
                    )}

                    {!isStudent && (
                        <Form.Item
                            label="Код преподавателя"
                            name="invite_code"
                            rules={[{required: true, message: "Введите код приглашения"}]}
                        >
                            <Input placeholder="Код приглашения"/>
                        </Form.Item>
                    )}

                    {isStudent && (
                        <Form.Item
                            label="Группа"
                            name="group_code"
                            rules={[{required: true, message: "Введите группу"}]}
                        >
                            <Input placeholder="ИУ6-12Б"/>
                        </Form.Item>
                    )}

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            {required: true, message: "Введите email"},
                            {type: "email", message: "Некорректный email"},
                        ]}
                    >
                        <Input placeholder="student@example.com"/>
                    </Form.Item>

                    <Form.Item
                        label="Пароль"
                        name="password"
                        rules={[
                            {required: true, message: "Введите пароль"},
                            {min: 6, message: "Пароль должен быть не короче 6 символов"},
                        ]}
                    >
                        <Input.Password placeholder="Пароль"/>
                    </Form.Item>

                    <Form.Item style={{marginTop: 8, marginBottom: 8}}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                        >
                            Создать аккаунт
                        </Button>
                    </Form.Item>

                    <Form.Item style={{marginBottom: 0}}>
                        <Button type="default" block onClick={() => navigate("/login")}>
                            Уже есть аккаунт
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}