import HeroSection from '../components/HeroSection'
import RequestCtaBanner from '../components/RequestCtaBanner'
import StartSection from '../components/StartSection'

/** Página de Inicio (HU-02). Solo compone secciones; cada una vive en `./components`. */
export default function HomePage() {
    return (
        <div className="flex flex-col gap-10 lg:gap-14">
            <HeroSection />
            <StartSection />
            <RequestCtaBanner />
        </div>
    )
}
