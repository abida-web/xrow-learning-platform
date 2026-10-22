import { createFileRoute } from '@tanstack/react-router'
import Hero from '../-components/Hero'
import StaticHeroCards from '../-components/StaticHeroCards'
import Featured from '../-components/Featured'
import WhyUs from '../-components/WhyUs'
import Footbar from '../-components/Footbar'

export const Route = createFileRoute('/_public/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <Hero />
      <StaticHeroCards />
      <Featured />
      <WhyUs />
      <Footbar />
    </div>
  )
}
