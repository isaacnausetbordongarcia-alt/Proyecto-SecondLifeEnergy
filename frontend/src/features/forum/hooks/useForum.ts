import { useEffect, useState } from 'react'
import { forumCategoryService } from '../../forum-category/services/forum-category-services'
import type { ForumCategory } from '../../forum-category/types/forum-category'
import { questionService } from '../../questions/service/question-sevice'
import type { Question } from '../../questions/types/question'

type ForumState =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'ready'; categories: ForumCategory[]; questions: Question[] }

/** Carga las categorías y las preguntas del foro. `reload` vuelve a pedirlas tras un error. */
export function useForum() {
    const [state, setState] = useState<ForumState>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let active = true
        Promise.all([forumCategoryService.getAll(), questionService.getAll()])
            .then(([categories, questions]) => {
                if (active) setState({ status: 'ready', categories, questions })
            })
            .catch((cause: unknown) => {
                if (!active) return
                setState({
                    status: 'error',
                    message: cause instanceof TypeError
                        ? 'No se ha podido conectar con el servidor. Compruebe que el servidor está en funcionamiento.'
                        : cause instanceof Error ? cause.message : 'No se han podido cargar las conversaciones.',
                })
            })
        return () => {
            active = false
        }
    }, [attempt])

    function reload() {
        setState({ status: 'loading' })
        setAttempt(value => value + 1)
    }

    return { state, reload }
}
