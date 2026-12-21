import Logo from "../Logo";

function Hero() {
    return (
        <section className="relative overflow-hidden rounded-3xl
            min-h-[340px] md:min-h-[410px]
            bg-gradient-to-br from-[#f8f5ff] via-[#f3edff] to-[#e9ddff]
            border border-purple-200
            shadow-[0_8px_30px_rgba(109,40,217,0.12)]
            ring-1 ring-purple-100">

            {/* 3D Background */}
            <Logo />

            {/* White-purple overlay */}
            <div className="absolute inset-0 z-[1]
                bg-[#fcfcfc]/45
                pointer-events-none"
            />

            {/* Decorative purple glows */}
            <div className="absolute -top-32 -left-24 z-[2]
                w-80 h-80 rounded-full
                bg-purple-500/50 blur-[100px]
                pointer-events-none"
            />

            <div className="absolute -bottom-40 -right-24 z-[2]
                w-[450px] h-[450px] rounded-full
                bg-violet-600/45 blur-[120px]
                pointer-events-none"
            />

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[2]
                w-72 h-72 rounded-full
                bg-fuchsia-400/25 blur-[100px]
                pointer-events-none"
            />

            {/* Content */}
            <div className="relative z-10 px-8 pb-8 pt-5 md:px-14 md:pb-14 md:pt-8
                flex flex-col items-center justify-center
                text-center min-h-[340px]">

                <span className="text-purple-600 text-xs font-bold
                    uppercase tracking-[0.25em] mb-5">
                    Featured content
                </span>

                <h1 className="text-4xl md:text-6xl font-black
                    text-gray-900 max-w-2xl leading-tight">
                    Discover.
                    <span className="text-purple-600"> Create.</span>
                    <br />
                    Share.
                </h1>

                <p className="relative top-11 text-gray-600 mt-5 max-w-lg mx-auto
                    text-sm md:text-ms">
                    Your space for creativity, knowledge and entertainment.
                    Watch amazing videos and share your own world.
                </p>
            </div>
        </section>
    );
}

export default Hero;