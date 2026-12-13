import { useCallback, useEffect, useMemo, useState } from 'react'
import { questionService } from '../../questions/service/question-sevice'
import type { Question } from '../../questions/types/question'
import { forumCategoryService } from '../services/forum-category-service'
import type { ForumCategory } from '../types/forum'

export function useForum() {
    const [categories, setCategories] = useState<ForumCategory[]>([])
    const [questions, setQuestions] = useState<Question[]>([])
    const [categoryId, setCategoryId] = useState<number | null>(null)
    const [draftQuery, setDraftQuery] = useState('')
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let active = true
        Promise.all([forumCategoryService.getAll(), questionService.getAll()])
            .then(([categoryData, questionData]) => {
                if (!active) return
                setCategories(categoryData)
                setQuestions(questionData)
            })
            .catch((cause: unknown) => {
                if (!active) return
                setError(cause instanceof TypeError
                    ? 'No se pudo conectar con el servidor.'
                    : cause instanceof Error ? cause.message : 'No se pudieron cargar las conversaciones.')
            })
            .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [reloadKey])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        setReloadKey(key => key + 1)
    }, [])

    const categoryNames = useMemo(
        () => new Map(categories.map(category => [category.id, category.name])),
        [categories],
    )

    const threads = useMemo(() => {
        const text = query.trim().toLowerCase()
        return questions
            .filter(question => categoryId === null || question.categoryId === categoryId)
            .filter(question => !text
                || question.title.toLowerCase().includes(text)
                || question.content.toLowerCase().includes(text))
            .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.id - a.id)
    }, [questions, categoryId, query])

    const activeCategory = categories.find(category => category.id === categoryId) ?? null

    return {
        categories, categoryNames, threads, activeCategory,
        categoryId, setCategoryId,
        draftQuery, setDraftQuery,
        search: () => setQuery(draftQuery),
        loading, error, reload,
    }
}
