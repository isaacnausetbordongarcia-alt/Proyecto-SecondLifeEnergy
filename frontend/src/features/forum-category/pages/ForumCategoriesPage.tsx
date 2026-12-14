import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { optionalText, text } from '../../../components/admin/formValues'
import { forumCategoryService } from '../services/forum-category-services'
import type { ForumCategory } from '../types/forum-category'

export default function ForumCategoriesPage() {
    return (
        <AdminCrudPage<ForumCategory>
            section="Contenido"
            resource="forum-category"
            title="Categorías del foro"
            description="Temas en los que se agrupan las preguntas del foro. Aparecen en el filtro «Tema» de la página pública."
            noun={{ article: 'la', name: 'categoría' }}
            load={forumCategoryService.getAll}
            rowKey={category => String(category.id)}
            rowName={category => category.name}
            searchText={category => `${category.name} ${category.description ?? ''}`}
            searchPlaceholder="Buscar categoría"
            emptyText="Todavía no hay categorías."
            columns={[
                { header: 'Nombre', cell: category => category.name, primary: true },
                { header: 'Descripción', cell: category => category.description || '—' },
            ]}
            fields={[
                { name: 'name', label: 'Nombre', required: true, maxLength: 100 },
                { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 255 },
            ]}
            emptyValues={{ name: '', description: '' }}
            toValues={category => ({ name: category.name, description: category.description ?? '' })}
            create={values => forumCategoryService.create({ name: text(values, 'name'), description: optionalText(values, 'description') })}
            update={(category, values) => forumCategoryService.update(category.id, { name: text(values, 'name'), description: optionalText(values, 'description') })}
            remove={category => forumCategoryService.remove(category.id)}
            deleteWarning="Las preguntas de esta categoría podrían dejar de mostrarse o impedir el borrado."
        />
    )
}
