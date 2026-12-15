import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { optionalText, text } from '../../../components/admin/formValues'
import type { FormValues } from '../../../components/admin/types'
import Icon from '../../../components/ui/Icon'
import { simulationService } from '../services/simulations-services'
import type { Simulations } from '../types/simulations'

function toPayload(values: FormValues) {
    return {
        title: text(values, 'title'),
        platform: text(values, 'platform'),
        url: text(values, 'url'),
        objectives: text(values, 'objectives'),
        description: optionalText(values, 'description'),
        materials: optionalText(values, 'materials'),
    }
}

export default function SimulationsPage() {
    return (
        <AdminCrudPage<Simulations>
            section="Contenido"
            resource="simulation"
            title="Simulaciones"
            description="Prácticas guiadas en simuladores externos, con sus objetivos y los materiales relacionados."
            noun={{ article: 'la', name: 'simulación' }}
            load={simulationService.getAll}
            rowKey={simulation => String(simulation.id)}
            rowName={simulation => simulation.title}
            searchText={simulation => `${simulation.title} ${simulation.platform} ${simulation.description ?? ''}`}
            searchPlaceholder="Buscar por título o plataforma"
            emptyText="Todavía no hay simulaciones."
            columns={[
                { header: 'Título', cell: simulation => simulation.title, primary: true },
                { header: 'Plataforma', cell: simulation => simulation.platform },
                {
                    header: 'Enlace',
                    cell: simulation => (
                        <a href={simulation.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-action hover:underline">
                            Abrir
                            <Icon name="external" size={14} />
                            <span className="sr-only">{simulation.title} (se abre en otra pestaña)</span>
                        </a>
                    ),
                },
            ]}
            fields={[
                { name: 'title', label: 'Título', required: true, maxLength: 150 },
                { name: 'platform', label: 'Plataforma', required: true, maxLength: 100, placeholder: 'CircuitJS1, Wokwi…' },
                { name: 'url', label: 'URL', type: 'url', required: true, maxLength: 255, placeholder: 'https://…' },
                { name: 'objectives', label: 'Objetivos', type: 'textarea', required: true },
                { name: 'description', label: 'Descripción', type: 'textarea' },
                { name: 'materials', label: 'Materiales necesarios', type: 'textarea' },
            ]}
            emptyValues={{ title: '', platform: '', url: '', objectives: '', description: '', materials: '' }}
            toValues={simulation => ({
                title: simulation.title,
                platform: simulation.platform,
                url: simulation.url,
                objectives: simulation.objectives,
                description: simulation.description ?? '',
                materials: simulation.materials ?? '',
            })}
            create={values => simulationService.create(toPayload(values))}
            update={(simulation, values) => simulationService.update(simulation.id, toPayload(values))}
            remove={simulation => simulationService.remove(simulation.id)}
        />
    )
}
