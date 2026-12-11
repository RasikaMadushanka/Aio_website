import { Departments } from '../components/home/Departments'
import { Hero } from '../components/home/Hero'
import {
  BrandStory,
  Campaign,
  CampaignGrid,
  FeaturedCollection,
  Marquee,
  NewArrivals,
  Newsletter,
  Showcase,
} from '../components/home/Sections'

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Departments />
      <FeaturedCollection />
      <Showcase />
      <NewArrivals />
      <Campaign />
      <CampaignGrid />
      <BrandStory />
      <Newsletter />
    </>
  )
}
