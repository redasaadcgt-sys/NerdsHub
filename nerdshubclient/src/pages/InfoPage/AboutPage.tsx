import InfoPageLayout from "../../components/InfoPage/InfoPageLayout";

const topics = [
    {
        title: "Tutorials & Learning",
        description:"Learn through practical tutorials, step-by-step walkthroughs, and focused courses covering programming languages, frameworks, and development tools.",
    },
    {
        title: "Problem Solving",
        description:"Explore real-world programming challenges, debugging sessions, bug fixes, and practical explanations that help developers understand how problems are solved.",
    },
    {
        title: "Knowledge Sharing",
        description:"Share your experience, demonstrate useful techniques, discuss code improvements, and contribute solutions that help other developers grow.",
    },
    {
        title: "Developer Community",
        description:"Connect with developers, exchange ideas, discuss technical topics, and learn from different perspectives and development experiences.",
    },
];

const features = [
    {
        title: "Video Discovery & Recommendations",
        description:"Discover programming content through personalized recommendations, trending videos, related videos, and an algorithm that helps surface relevant content.",
    },
    {
        title: "Video Search",
        description:"Search for videos and find tutorials, technical walkthroughs, and other programming-related content.",
    },
    {
        title: "Video Upload & Playback",
        description:"Upload and watch programming videos, track video views, and explore content shared by other developers.",
    },
    {
        title: "Channels & Creator Pages",
        description:"Explore creator pages, discover their published videos, and learn more about the developers behind the content.",
    },
    {
        title: "Subscriptions",
        description:"Subscribe to creators and keep up with the content they publish.",
    },
    {
        title: "Community Engagement",
        description:"Like or dislike videos, post comments, and react to comments. Comment reactions also help determine the order in which comments are displayed.",
    },
    {
        title: "Content Moderation",
        description: "Automatically detect inappropriate language in usernames, channel information, video titles and descriptions, and comments to help maintain a respectful community.",
    },
    {
        title: "Watch & Liked History",
        description:"Keep track of previously watched videos and revisit videos you've liked.",
    },
    {
        title: "Explore Without an Account",
        description:"Browse videos, discover creators, and explore the platform without signing in. Certain interactions require an account.",
    },
];

const technologies = [
    "React",
    "TypeScript",
    "ASP.NET Core Web API",
    "PostgreSQL",
    "Tailwind CSS",
    "React Three Fiber",
];

function AboutPage() {
    return (
        <InfoPageLayout
            title="About NerdsHub"
            subtitle="A video-sharing platform focused on programming, development, and sharing technical knowledge."
        >
            {/* Purpose */}
            <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    Our Purpose
                </h2>

                <p className="text-gray-600 text-sm leading-7">
                    NerdsHub is a video platform built around developers
                    and programming-related content. Its goal is to create
                    a dedicated space where developers can learn, share
                    experiences, explore technical topics, and build a
                    growing knowledge base together.
                </p>

                <p className="text-gray-600 text-sm leading-7 mt-3">
                    From helpful tutorials and niche courses to debugging
                    sessions, problem-solving walkthroughs, and practical
                    fixes, NerdsHub aims to make valuable development
                    knowledge easier to discover and share.
                </p>
            </section>

            <div className="my-8 border-t border-gray-100" />

            {/* Platform Content */}
            <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    What You'll Find Here
                </h2>

                <p className="text-gray-600 text-sm leading-7 mb-5">
                    The platform focuses on practical learning and
                    knowledge sharing across different areas of software
                    development.
                </p>

                <div className="mt-2 divide-y divide-gray-100 border-t border-gray-100">
                    {topics.map((topic) => (
                        <div key={topic.title} className="py-4 first:pt-4 last:pb-0">
                            <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                {topic.title}
                            </h3>

                            <p className="text-sm text-gray-500 leading-6">
                                {topic.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="my-8 border-t border-gray-100" />

            {/* Platform Features */}
            <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    Platform Features
                </h2>

                <p className="text-gray-600 text-sm leading-7 mb-5">
                    NerdsHub includes features designed to make discovering,
                    watching, and sharing programming content easier.
                </p>

                <div className="mt-2 divide-y divide-gray-100 border-t border-gray-100">
                    {features.map((feature) => (
                        <div key={feature.title} className="py-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                {feature.title}
                            </h3>

                            <p className="text-sm text-gray-500 leading-6">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="my-8 border-t border-gray-100" />

            {/* Technology Stack */}
            <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    Technology Stack
                </h2>

                <p className="text-gray-600 text-sm leading-7 mb-5">
                    NerdsHub is developed using a modern web stack,
                    combining a responsive frontend, a backend API,
                    and a relational database.
                </p>

                <div className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                        <span
                            key={tech}
                            className="px-3 py-1.5 rounded-md bg-purple-50
                                text-purple-700 text-xs font-medium"
                        >
                            {tech}
                        </span>
                    ))}
                </div>
            </section>

            <div className="my-8 border-t border-gray-100" />


            {/* Project Background */}
            <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    The Story Behind NerdsHub
                </h2>

                <p className="text-gray-600 text-sm leading-7">
                    NerdsHub was started in 2026 by Reda Saad as an
                    independent project built around a simple idea:
                    programming knowledge becomes more valuable when
                    it is shared.
                </p>

                <p className="text-gray-600 text-sm leading-7 mt-3">
                    The platform is being developed with the long-term
                    vision of creating a useful community and learning
                    environment for developers of different backgrounds
                    and experience levels.
                </p>
            </section>

            <div className="my-8 border-t border-gray-100" />

            {/* Development Status */}
            <section>
                <div className="flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />

                    <h2 className="text-lg font-semibold text-gray-900">
                        Development Status
                    </h2>
                </div>

                <p className="text-gray-600 text-sm leading-7">
                    NerdsHub is actively being developed, with many core features
                    already implemented and others still in progress. The platform
                    continues to evolve as new features, improvements, and ideas
                    are introduced.
                </p>
            </section>
        </InfoPageLayout>
    );
}

export default AboutPage;
