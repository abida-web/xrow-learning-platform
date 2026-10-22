import { Button } from '#/components/ui/button'
import { Link } from '@tanstack/react-router'
import { ArrowRight, GraduationCap } from 'lucide-react'
import React from 'react'

const Hero = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[300px_1fr] md:grid-cols-[350px_1fr] lg:grid-cols-[500px_1fr] gap-5  mt-5">
      <div className="flex flex-col gap-5 mt-20">
        <span className="bg-orange-100 px-5 py-1 font-semibold border flex items-center gap-2 border-orange-200 text-orange-700 w-fit rounded-full text-sm">
          <GraduationCap size={20} />
          Learn • Build • Grow
        </span>
        <h1 className="text-slate-950 text-3xl md:text-4xl lg:text-5xl font-montserrat  font-bold">
          Your Journey Into Programming Starts{' '}
          <span className="relative inline-block">
            <span className="relative z-10 bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
              Here.
            </span>
            <svg
              className="absolute  -bottom-3 left-0 w-full h-3 text-orange-200/50 -z-0"
              viewBox="0 0 200 10"
              fill="currentColor"
            >
              <path
                d="M0,5 Q25,0 50,5 T100,5 T150,5 T200,5"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
              />
            </svg>
          </span>
        </h1>
        <p className="text-gray-500 ">
          At Xrow, we help Afghan girls build real tech skills through hands-on
          projects, expert-led courses, and a supportive community.
        </p>
        <Link to="/dashboard/courses" search={{ query: '' }}>
          <Button className=" bg-orange-500 hover:bg-orange-600 w-fit px-15">
            Explore Courses <ArrowRight />
          </Button>
        </Link>
      </div>
      <img
        src={'/hero.PNG'}
        alt="Afghan girls learning to code together"
        className="w-full h-[520px] object-cover rounded-2xl"
      />
    </div>
  )
}

export default Hero
