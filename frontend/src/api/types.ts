export interface Topic {
    id: number
    type: string
    title: string
    description: string | null
}

export interface TheorySection {
    id: number
    order_index: number
    content: string
}
