import {useEffect, useMemo, useRef, useState} from "react";
import {Card, Typography, Button, Space, InputNumber, Tag} from "antd";

const {Title, Paragraph, Text} = Typography;

type Mode = "search" | "insert" | "delete";

type Node = {
    id: number;
    key: number;
    left: Node | null;
    right: Node | null;
};

type PositionedNode = Node & { x: number; y: number };

type Step = {
    codeLine: number;
    explain: string;
    highlightNodeId?: number;
    highlightEdgeToId?: number;
    action?: "none" | "insert" | "delete" | "found" | "not_found";
};

type Props = { mode: Mode };

let nextId = 1;

function insertNode(root: Node | null, key: number): Node {
    if (!root) return {id: nextId++, key, left: null, right: null};
    if (key < root.key) root.left = insertNode(root.left, key);
    else if (key > root.key) root.right = insertNode(root.right, key);
    return root;
}

function buildDefaultTree(): Node | null {
    nextId = 1;
    let root: Node | null = null;
    [8, 3, 10, 1, 6, 14, 4, 7, 13].forEach(k => root = insertNode(root, k));
    return root;
}

function layoutTree(root: Node | null): PositionedNode[] {
    const res: PositionedNode[] = [];
    const levelGap = 90;
    const nodeGap = 55;

    function dfs(node: Node | null, depth: number, xMin: number, xMax: number) {
        if (!node) return;
        const x = (xMin + xMax) / 2;
        const y = depth * levelGap + 40;
        res.push({...node, x, y});
        dfs(node.left, depth + 1, xMin, x - nodeGap);
        dfs(node.right, depth + 1, x + nodeGap, xMax);
    }

    dfs(root, 0, 60, 840);
    return res;
}

function cloneTree(root: Node | null): Node | null {
    if (!root) return null;
    return {
        id: root.id,
        key: root.key,
        left: cloneTree(root.left),
        right: cloneTree(root.right),
    };
}

function insertPure(root: Node | null, key: number): Node {
    if (!root) return {id: nextId++, key, left: null, right: null};
    if (key < root.key) root.left = insertPure(root.left, key);
    else if (key > root.key) root.right = insertPure(root.right, key);
    return root;
}

function deletePure(root: Node | null, key: number): Node | null {
    if (!root) return null;

    if (key < root.key) {
        root.left = deletePure(root.left, key);
        return root;
    }
    if (key > root.key) {
        root.right = deletePure(root.right, key);
        return root;
    }

    if (!root.left && !root.right) return null;
    if (!root.left) return root.right;
    if (!root.right) return root.left;

    let succParent: Node = root;
    let succ: Node = root.right;
    while (succ.left) {
        succParent = succ;
        succ = succ.left;
    }

    root.key = succ.key;

    if (succParent === root) {
        succParent.right = succ.right;
    } else {
        succParent.left = succ.right;
    }

    return root;
}

const CODE: Record<Mode, string[]> = {
    search: [
        "node = root",
        "while node != null:",
        "    if k == node.key: return FOUND",
        "    if k < node.key: node = node.left",
        "    else: node = node.right",
        "return NOT_FOUND"
    ],
    insert: [
        "if root == null: root = new Node(k)",
        "node = root",
        "while true:",
        "    if k < node.key:",
        "        if node.left == null: node.left = new Node(k); break",
        "        else node = node.left",
        "    else if k > node.key:",
        "        if node.right == null: node.right = new Node(k); break",
        "        else node = node.right",
        "    else: break (duplicate)"
    ],
    delete: [
        "node = root",
        "parent = null",
        "while node != null and node.key != k:",
        "    parent = node",
        "    if k < node.key: node = node.left",
        "    else: node = node.right",
        "if node == null: return",
        "case 1: node is leaf -> cut from parent",
        "case 2: node has 1 child -> lift child",
        "case 3: node has 2 children:",
        "    succ = min(node.right)",
        "    node.key = succ.key",
        "    delete succ"
    ]
};

function buildSteps(mode: Mode, root: Node | null, k: number): Step[] {
    if (mode === "search") {
        const steps: Step[] = [];
        let node = root;

        steps.push({
            codeLine: 0,
            explain: "Начинаем поиск с корня дерева.",
            highlightNodeId: node?.id,
        });

        while (node) {
            steps.push({
                codeLine: 1,
                explain: "Пока текущий узел существует — продолжаем цикл поиска.",
                highlightNodeId: node.id
            });

            if (k === node.key) {
                steps.push({
                    codeLine: 2,
                    explain: `Ключ k=${k} совпал с ключом текущего узла. Значит элемент найден.`,
                    highlightNodeId: node.id,
                    action: "found"
                });
                return steps;
            }

            if (k < node.key) {
                steps.push({
                    codeLine: 3,
                    explain: `k=${k} меньше ${node.key}, значит спускаемся в левое поддерево.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.left?.id,
                });
                node = node.left;
                if (node) {
                    steps.push({
                        codeLine: 1,
                        explain: "Переходим к левому ребёнку и продолжаем цикл.",
                        highlightNodeId: node.id
                    });
                }
            } else {
                steps.push({
                    codeLine: 4,
                    explain: `k=${k} больше ${node.key}, значит спускаемся в правое поддерево.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.right?.id,
                });
                node = node.right;
                if (node) {
                    steps.push({
                        codeLine: 1,
                        explain: "Переходим к правому ребёнку и продолжаем цикл.",
                        highlightNodeId: node.id
                    });
                }
            }
        }

        steps.push({
            codeLine: 5,
            explain: "Мы дошли до пустого поддерева. Значит, такого ключа в дереве нет.",
            action: "not_found"
        });
        return steps;
    }

    if (mode === "insert") {
        const steps: Step[] = [];

        if (!root) {
            steps.push({
                codeLine: 0,
                explain: `Дерево пустое. Создаём корневой узел с ключом k=${k}.`,
                action: "insert",
            });
            return steps;
        }

        let node: Node | null = root;

        steps.push({
            codeLine: 1,
            explain: "Дерево не пустое. Начинаем вставку с корня.",
            highlightNodeId: node.id,
        });

        while (node) {
            steps.push({
                codeLine: 2,
                explain: "Запускаем цикл поиска места для вставки.",
                highlightNodeId: node.id,
            });

            if (k < node.key) {
                steps.push({
                    codeLine: 3,
                    explain: `k=${k} меньше ${node.key}. Значит, идём в левое поддерево.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.left?.id,
                });

                if (!node.left) {
                    steps.push({
                        codeLine: 4,
                        explain: "Левого ребёнка нет — сюда и вставляем новый узел.",
                        highlightNodeId: node.id,
                        action: "insert",
                    });
                    return steps;
                }

                steps.push({
                    codeLine: 5,
                    explain: "Левый ребёнок существует. Переходим к нему и продолжаем поиск места.",
                    highlightNodeId: node.left.id,
                });

                node = node.left;
                continue;
            }

            if (k > node.key) {
                steps.push({
                    codeLine: 6,
                    explain: `k=${k} больше ${node.key}. Значит, идём в правое поддерево.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.right?.id,
                });

                if (!node.right) {
                    steps.push({
                        codeLine: 7,
                        explain: "Правого ребёнка нет — сюда и вставляем новый узел.",
                        highlightNodeId: node.id,
                        action: "insert",
                    });
                    return steps;
                }

                steps.push({
                    codeLine: 8,
                    explain: "Правый ребёнок существует. Переходим к нему и продолжаем поиск места.",
                    highlightNodeId: node.right.id,
                });

                node = node.right;
                continue;
            }

            steps.push({
                codeLine: 9,
                explain: `Ключ k=${k} уже есть в дереве. Вставку не выполняем.`,
                highlightNodeId: node.id,
                action: "none",
            });
            return steps;
        }

        return steps;
    }

    if (mode === "delete") {
        const steps: Step[] = [];

        if (!root) {
            steps.push({
                codeLine: 0,
                explain: "Дерево пустое — удалять нечего.",
                action: "not_found",
            });
            return steps;
        }

        let node: Node | null = root;
        let parent: Node | null = null;

        steps.push({
            codeLine: 0,
            explain: "Начинаем удаление с корня дерева.",
            highlightNodeId: node.id,
        });
        steps.push({
            codeLine: 1,
            explain: "Заводим указатель parent = null (родителя у корня нет).",
            highlightNodeId: node.id,
        });

        while (node && node.key !== k) {
            steps.push({
                codeLine: 2,
                explain: "Пока текущий узел существует и его ключ не равен k — продолжаем поиск удаляемого узла.",
                highlightNodeId: node.id,
            });

            parent = node;
            steps.push({
                codeLine: 3,
                explain: `Запоминаем родителя: parent = ${parent.key}.`,
                highlightNodeId: parent.id,
            });

            if (k < node.key) {
                steps.push({
                    codeLine: 4,
                    explain: `k=${k} меньше ${node.key}, спускаемся влево.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.left?.id,
                });
                node = node.left;
            } else {
                steps.push({
                    codeLine: 5,
                    explain: `k=${k} больше ${node.key}, спускаемся вправо.`,
                    highlightNodeId: node.id,
                    highlightEdgeToId: node.right?.id,
                });
                node = node.right;
            }

            if (node) {
                steps.push({
                    codeLine: 2,
                    explain: "Переходим к следующему узлу и продолжаем цикл поиска.",
                    highlightNodeId: node.id,
                });
            }
        }

        if (!node) {
            steps.push({
                codeLine: 6,
                explain: "Мы дошли до пустого поддерева — такого ключа в дереве нет, удаление не выполняется.",
                action: "not_found",
            });
            return steps;
        }

        steps.push({
            codeLine: 6,
            explain: `Узел с ключом k=${k} найден. Теперь определяем, как его корректно удалить.`,
            highlightNodeId: node.id,
        });

        const hasLeft = !!node.left;
        const hasRight = !!node.right;

        if (!hasLeft && !hasRight) {
            steps.push({
                codeLine: 7,
                explain: "Узел является листом (нет детей). Просто отсоединяем его от родителя.",
                highlightNodeId: node.id,
                action: "delete",
            });
            return steps;
        }

        if (hasLeft !== hasRight) {
            const child = node.left ?? node.right;
            steps.push({
                codeLine: 8,
                explain: "У узла ровно один ребёнок. Этот ребёнок поднимается на место удаляемого узла.",
                highlightNodeId: node.id,
                highlightEdgeToId: child?.id,
                action: "delete",
            });
            return steps;
        }

        steps.push({
            codeLine: 9,
            explain: "У узла два ребёнка. На его место ставим преемника — минимальный элемент правого поддерева.",
            highlightNodeId: node.id,
        });

        let succ: Node | null = node.right;

        steps.push({
            codeLine: 10,
            explain: "Переходим в правое поддерево и ищем там минимальный элемент (идём всегда влево).",
            highlightNodeId: succ?.id,
        });

        while (succ && succ.left) {
            steps.push({
                codeLine: 10,
                explain: `Текущий кандидат = ${succ.key}. Он не минимальный, так как есть левый ребёнок. Идём влево.`,
                highlightNodeId: succ.id,
                highlightEdgeToId: succ.left.id,
            });
            succ = succ.left;
        }

        if (succ) {
            steps.push({
                codeLine: 10,
                explain: `Преемник найден: succ = ${succ.key}. Это минимальный элемент правого поддерева.`,
                highlightNodeId: succ.id,
            });

            steps.push({
                codeLine: 11,
                explain: `Копируем ключ преемника в удаляемый узел: node.key = ${succ.key}.`,
                highlightNodeId: node.id,
                action: "delete",
            });

            steps.push({
                codeLine: 12,
                explain: "Теперь удаляем сам узел-преемник. У него не бывает левого ребёнка, поэтому это сводится к случаю листа или узла с одним правым ребёнком.",
                highlightNodeId: succ.id,
                action: "delete",
            });
        }

        return steps;
    }
    return [];
}

export default function BSTAlgoPlayer({mode}: Props) {
    const [root, setRoot] = useState<Node | null>(() => buildDefaultTree());
    const [k, setK] = useState<number | null>(null);

    const [steps, setSteps] = useState<Step[]>([]);
    const [stepIndex, setStepIndex] = useState(0);
    const [running, setRunning] = useState(false);

    const nodes = useMemo(() => layoutTree(root), [root]);
    const coords = useMemo(() => {
        const m = new Map<number, PositionedNode>();
        nodes.forEach(n => m.set(n.id, n));
        return m;
    }, [nodes]);
    const svgHeight = useMemo(() => {
        if (nodes.length === 0) return 520;
        const maxY = Math.max(...nodes.map(n => n.y));
        return Math.max(520, maxY + 80);
    }, [nodes]);

    const currentStep = steps[stepIndex];

    const svgRef = useRef<SVGSVGElement | null>(null);
    const finalRootRef = useRef<Node | null>(null);
    const appliedFinalRef = useRef(false);

    function start() {
        if (k === null) return;

        const s = buildSteps(mode, root, k);

        let cloned = cloneTree(root);
        if (mode === "insert") {
            finalRootRef.current = insertPure(cloned, k);
        } else if (mode === "delete") {
            finalRootRef.current = deletePure(cloned, k);
        } else {
            finalRootRef.current = cloned;
        }

        appliedFinalRef.current = false;
        setSteps(s);
        setStepIndex(0);
        setRunning(true);
    }

    function next() {
        if (!running) return;
        setStepIndex(i => Math.min(i + 1, steps.length - 1));
    }

    function prev() {
        if (!running) return;
        setStepIndex(i => Math.max(i - 1, 0));
    }

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (!running) return;
            if (e.key === "Enter" || e.key === "ArrowRight") next();
            if (e.key === "ArrowLeft") prev();
        }

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [running, steps.length]);

    useEffect(() => {
        if (!running) return;
        if (appliedFinalRef.current) return;
        if (steps.length === 0) return;

        const lastIndex = steps.length - 1;
        const lastStep = steps[lastIndex];

        if (stepIndex === lastIndex && (lastStep.action === "insert" || lastStep.action === "delete")) {
            setRoot(finalRootRef.current);
            appliedFinalRef.current = true;
        }
    }, [running, stepIndex, steps]);

    const title =
        mode === "search" ? "Визуализация поиска"
            : mode === "insert" ? "Визуализация вставки"
                : "Визуализация удаления";

    return (
        <div
            style={{
                width: "100vw",
                position: "relative",
                left: "50%",
                right: "50%",
                marginLeft: "-50vw",
                marginRight: "-50vw",
                marginTop: 24,
                marginBottom: 24,
                padding: "0 24px",
                boxSizing: "border-box",
            }}
        >
            <Card style={{width: "100%"}}>
                <Title level={2} style={{marginBottom: 12}}>{title}</Title>

                <Space style={{marginBottom: 16}}>
                    <Text>Ключ k:</Text>
                    <InputNumber value={k} onChange={setK}/>
                    <Button type="primary" onClick={start}>Запустить</Button>
                    <Button onClick={() => {
                        setRoot(buildDefaultTree());
                        setK(null);
                        setSteps([]);
                        setRunning(false);
                        setStepIndex(0);
                    }}>
                        Сбросить
                    </Button>
                </Space>

                <div style={{display: "flex", gap: 16, width: "100%"}}>
                    <div style={{flex: "0 0 36%", minWidth: 0}}>
                        <Card size="small" title="Алгоритм">
                            <div style={{fontFamily: "monospace", fontSize: 14, lineHeight: 1.6}}>
                                {CODE[mode].map((line, idx) => (
                                    <div key={idx}
                                         style={{
                                             padding: "2px 6px",
                                             borderRadius: 4,
                                             background: currentStep?.codeLine === idx ? "#ffe58f" : "transparent",
                                             fontWeight: currentStep?.codeLine === idx ? 700 : 400
                                         }}>
                                        {line}
                                    </div>
                                ))}
                            </div>

                            <div style={{marginTop: 12}}>
                                <Text strong>Пояснение:</Text>
                                <Paragraph style={{marginTop: 6, textAlign: "justify"}}>
                                    {currentStep?.explain || "Нажми «Запустить», чтобы начать шаги."}
                                </Paragraph>

                                {currentStep?.action === "found" && <Tag color="green">Найдено</Tag>}
                                {currentStep?.action === "not_found" && <Tag color="red">Не найдено</Tag>}
                                {currentStep?.action === "insert" && <Tag color="blue">Вставка</Tag>}
                            </div>
                        </Card>
                    </div>

                    <div style={{flex: 1, minWidth: 0}}>
                        <Card size="small" title="Дерево">
                            <div style={{width: "100%", maxHeight: 520, overflow: "auto"}}>
                                <svg
                                    ref={svgRef}
                                    width={900}
                                    height={svgHeight}
                                    style={{
                                        border: "1px solid #eee",
                                        borderRadius: 8,
                                        cursor: running ? "pointer" : "default"
                                    }}
                                    onClick={() => running && next()}
                                >
                                    {nodes.map(n => {
                                        const left = n.left ? coords.get(n.left.id) : null;
                                        const right = n.right ? coords.get(n.right.id) : null;

                                        const edgeColor = (toId?: number) =>
                                            currentStep?.highlightEdgeToId === toId ? "#fa8c16" : "#999";

                                        return (
                                            <g key={`edges-${n.id}`}>
                                                {left && (
                                                    <line
                                                        x1={n.x} y1={n.y}
                                                        x2={left.x} y2={left.y}
                                                        stroke={edgeColor(left.id)} strokeWidth={2.5}
                                                    />
                                                )}
                                                {right && (
                                                    <line
                                                        x1={n.x} y1={n.y}
                                                        x2={right.x} y2={right.y}
                                                        stroke={edgeColor(right.id)} strokeWidth={2.5}
                                                    />
                                                )}
                                            </g>
                                        );
                                    })}

                                    {/* узлы */}
                                    {nodes.map(n => {
                                        const isActive = currentStep?.highlightNodeId === n.id;
                                        return (
                                            <g key={n.id}>
                                                <circle
                                                    cx={n.x} cy={n.y} r={22}
                                                    fill={isActive ? "#bae0ff" : "white"}
                                                    stroke={isActive ? "#1677ff" : "#333"}
                                                    strokeWidth={isActive ? 3 : 2}
                                                />
                                                <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14"
                                                      fontWeight="600">
                                                    {n.key}
                                                </text>
                                            </g>
                                        );
                                    })}
                                </svg>
                            </div>

                            <div style={{display: "flex", justifyContent: "space-between", marginTop: 12}}>
                                <Button onClick={prev} disabled={!running || stepIndex === 0}>
                                    Назад
                                </Button>
                                <Button onClick={next} disabled={!running || stepIndex === steps.length - 1}>
                                    Далее
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </Card>
        </div>
    );
}