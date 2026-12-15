import HeroSection from '../components/HeroSection'
import RequestCtaBanner from '../components/RequestCtaBanner'
import StartSection from '../components/StartSection'

export default function HomePage() {
    return (
        <div className="flex flex-col gap-10 lg:gap-14">
            <HeroSection />
            <StartSection />
            <RequestCtaBanner />
        </div>
    )
}
