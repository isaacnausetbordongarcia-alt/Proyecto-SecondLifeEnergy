import { Outlet, useLocation } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Header from '../components/layout/Header'

export default function PublicLayout() {
    const { pathname } = useLocation()

    return (
        <div className="flex min-h-screen flex-col bg-page">
            <Header />
            <main className="mx-auto w-full max-w-[1504px] flex-1 px-5 pt-7 pb-10 sm:px-8 lg:px-16 lg:pt-9 lg:pb-14">
                {/* Keying by path fades each page in; filters and dialogs only change the query, so they do not replay it. */}
                <div key={pathname} className="motion-safe:animate-fade-up">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    )
}
