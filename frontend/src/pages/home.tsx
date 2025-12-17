import {useNavigate} from 'react-router-dom';
import {isLoggedIn} from "../utils/auth";

export default function Home() {
    const navigate = useNavigate();
    return (
        <div>
            <h1>Бинарные сортированные деревья</h1>

            <div className="card" style={{marginBottom: 20, textAlign: 'justify'}}>
                <p>
                    Бинарное дерево поиска (БДП, Binary Search Tree, BST) — это динамическая структура
                    данных, в которой элементы организованы в виде иерархического дерева. Каждый узел
                    содержит некоторое значение и может иметь не более двух потомков, называемых левым и
                    правым дочерними узлами. Основное свойство бинарного дерева поиска состоит в том, что
                    для любого узла все элементы в его левом поддереве имеют значения, строго меньшие
                    значения этого узла, а элементы в правом поддереве — строго большие. Это правило
                    обеспечивает возможность эффективного выполнения большинства операций, поскольку на
                    каждом шаге область поиска фактически делится на две части — меньшие и большие значения.
                </p>

                <p>
                    Благодаря своему свойству упорядоченности бинарное дерево поиска позволяет выполнять
                    операции поиска, вставки и удаления элементов значительно быстрее, чем в обычных
                    неструктурированных наборах данных. При поиске элемента мы начинаем с корневого узла и
                    каждый раз сравниваем искомое значение с текущим. Если значение меньше, переходим в
                    левое поддерево, если больше — в правое. Таким образом, на каждом шаге исключается
                    половина возможных вариантов, что обеспечивает среднюю временную сложность около
                    O(log n).
                </p>

                <p>
                    Вставка нового элемента выполняется по тому же принципу: мы последовательно спускаемся
                    по дереву, выбирая направление в зависимости от сравнений, пока не попадём на пустое
                    место, куда и помещается новый узел. Удаление элемента сложнее, поскольку требует
                    сохранения правильной структуры дерева. Если удаляемый узел является листом, его просто
                    убирают. Если у него есть один потомок, этот потомок поднимается на его место. Наиболее
                    непростой случай — когда узел имеет двух детей: тогда значение заменяется минимальным
                    элементом в правом поддереве или максимальным в левом, после чего удаляется узел,
                    содержащий это значение.
                </p>

                <p>
                    Бинарное дерево поиска поддерживает разные способы обхода. Один из самых важных —
                    симметричный обход (in-order), который проходит дерево в порядке: левое поддерево →
                    узел → правое поддерево. Такой обход возвращает элементы в отсортированном виде и
                    подчёркивает связь BST с бинарным поиском и структурами, работающими с упорядоченными
                    данными.
                </p>

                <p>
                    Хотя в среднем BST показывает высокую эффективность, его производительность зависит от
                    формы дерева. Если элементы вставляются в отсортированном порядке, дерево может
                    выродиться в цепочку, и тогда глубина становится равной количеству элементов, а
                    операции начинают работать за O(n). В реальных приложениях это решается использованием
                    самобалансирующихся деревьев — AVL, красно-чёрных, splay и других, которые
                    автоматически поддерживают высоту дерева на уровне O(log n). Тем не менее классическое
                    BST остаётся важной фундаментальной структурой, на которой основано множество других
                    алгоритмов.
                </p>

                <p>
                    Бинарные деревья поиска находят применение в компиляторах, системах индексации,
                    навигационных структурах, базах данных, поисковых алгоритмах, словарях и ассоциативных
                    массивах. Это одна из ключевых структур данных, сочетающая простоту реализации,
                    эффективность и полноту концепции, что делает её удобным инструментом для хранения и
                    обработки упорядоченной информации.
                </p>
            </div>

            {isLoggedIn() && (
                <><h2 style={{marginTop: 32}}>Темы</h2>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                            gap: 16,
                            marginTop: 12,
                        }}
                    >
                        <div
                            onClick={() => navigate("/topic/search")}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") navigate("/topic/search");
                            }}
                            style={{
                                cursor: "pointer",
                                borderRadius: 12,
                                padding: "20px 18px",
                                border: "1px solid #e5e7eb",
                                background: "#fff",
                                fontWeight: 600,
                                fontSize: 18,
                                textAlign: "center",
                                transition: "transform .12s ease, box-shadow .12s ease",
                            }}
                            onMouseEnter={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 6px 18px rgba(0,0,0,0.08)";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                            }}
                            onMouseLeave={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                            }}
                        >
                            Поиск в BST
                        </div>

                        <div
                            onClick={() => navigate("/topic/insert")}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") navigate("/topic/insert");
                            }}
                            style={{
                                cursor: "pointer",
                                borderRadius: 12,
                                padding: "20px 18px",
                                border: "1px solid #e5e7eb",
                                background: "#fff",
                                fontWeight: 600,
                                fontSize: 18,
                                textAlign: "center",
                                transition: "transform .12s ease, box-shadow .12s ease",
                            }}
                            onMouseEnter={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 6px 18px rgba(0,0,0,0.08)";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                            }}
                            onMouseLeave={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                            }}
                        >
                            Вставка в BST
                        </div>

                        <div
                            onClick={() => navigate("/topic/delete")}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") navigate("/topic/delete");
                            }}
                            style={{
                                cursor: "pointer",
                                borderRadius: 12,
                                padding: "20px 18px",
                                border: "1px solid #e5e7eb",
                                background: "#fff",
                                fontWeight: 600,
                                fontSize: 18,
                                textAlign: "center",
                                transition: "transform .12s ease, box-shadow .12s ease",
                            }}
                            onMouseEnter={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 6px 18px rgba(0,0,0,0.08)";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                            }}
                            onMouseLeave={(e) => {
                                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                            }}
                        >
                            Удаление из BST
                        </div>
                    </div>

                </>)}
            {!isLoggedIn() && (
                <div
                    style={{
                        marginTop: 32,
                        padding: "12px 16px",
                        border: "1px solid #e5e7eb",
                        borderRadius: 10,
                        background: "#fafafa",
                        maxWidth: 600,
                        marginLeft: "auto",
                        marginRight: "auto",
                        fontSize: 16,
                        textAlign: "center",
                        lineHeight: 1.4
                    }}
                >
                    Чтобы получить полный доступ ко всем функциям, пожалуйста,&nbsp;
                    <span
                        style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }}
                        onClick={() => navigate("/register/role")}
                    >
                        зарегистрируйтесь
                    </span>
                    &nbsp;или&nbsp;
                    <span
                        style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }}
                        onClick={() => navigate("/login")}
                    >
                        войдите
                    </span>
                    &nbsp;в аккаунт.
                </div>
            )}
        </div>
    );
}