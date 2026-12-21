
import InfoPageLayout from "../../components/InfoPage/InfoPageLayout";


const sections = [
    {
        title: "1. Introduction",
        text: "These Terms of Use govern your access to and use of NerdsHub. By creating an account or using the platform, you agree to these terms. If you do not agree with them, you should discontinue using NerdsHub.",
    },
    {
        title: "2. Accounts and Responsibilities",
        text: "You are responsible for maintaining the security of your account and keeping your login credentials confidential. You must provide accurate information when creating an account and are responsible for activities performed through your account. You must not access accounts belonging to others or attempt to bypass account security.",
    },
    {
        title: "3. User-Generated Content",
        text: "NerdsHub allows users to upload videos, publish comments, share technical knowledge, and interact with content. You retain ownership of the original content you create. By uploading or publishing content, you grant NerdsHub a non-exclusive, worldwide, royalty-free license to host, store, reproduce, process, display, and distribute that content as necessary to operate, maintain, and provide the platform's features. This permission ends when the content is deleted, except where copies must be retained for technical, legal, or security reasons.",
    },
    {
        title: "4. Acceptable Use",
        text: "NerdsHub is intended for constructive learning, programming, and technical knowledge sharing. You must not upload malicious software, distribute illegal or harmful content, harass or threaten others, impersonate individuals, spam the platform, infringe intellectual property rights, attempt unauthorized access, or interfere with the platform's functionality or security.",
    },
    {
        title: "5. Intellectual Property",
        text: "You must respect the intellectual property rights of others. Only upload videos, images, code, and other materials that you own or have permission to use and share. NerdsHub's original branding, design, interface, and platform code are owned by their respective rights holders and may not be copied, reproduced, or used without permission.",
    },
    {
        title: "6. Community Interaction",
        text: "Users are expected to interact respectfully and contribute to a helpful technical community. Harassment, abusive behavior, spam, misleading conduct, and deliberately disruptive participation are not permitted. Violations may result in content removal or account restrictions.",
    },
    {
        title: "7. Content and Educational Information",
        text: "NerdsHub provides a platform for sharing tutorials, programming advice, technical solutions, and educational material. Content is primarily contributed by users and may contain errors, outdated information, or incomplete explanations. NerdsHub does not guarantee the accuracy or reliability of user-generated content. Users should independently evaluate technical information before applying it to their projects.",
    },
    {
        title: "8. Platform Availability",
        text: "NerdsHub may change, update, suspend, or discontinue features as the platform develops. We do not guarantee uninterrupted availability or that every feature will remain available permanently. Temporary interruptions may occur due to maintenance, technical issues, or circumstances beyond our control.",
    },
    {
        title: "9. Account Restrictions and Content Removal",
        text: "We may remove content, restrict access, suspend accounts, or take other reasonable measures when users violate these terms, applicable laws, or platform rules, or when necessary to protect NerdsHub and its users. Where appropriate, actions may be taken without prior notice.",
    },
    {
        title: "10. Limitation of Liability",
        text: "To the extent permitted by applicable law, NerdsHub and its operator are not liable for indirect, incidental, or consequential losses arising from the use of the platform, reliance on user-generated content, temporary service interruptions, or unauthorized access. Nothing in these terms excludes liability that cannot legally be excluded under applicable law.",
    },
    {
        title: "11. Changes to These Terms",
        text: "These Terms of Use may be updated as NerdsHub introduces features, changes its functionality, or develops its community rules. The latest version will be published on this page with an updated revision date. Where required by applicable law, users will be notified of material changes. Continued use of the platform after updated terms take effect constitutes acceptance where permitted by applicable law.",
    },
];

function TermsPage() {
    return (
        <InfoPageLayout
            title="Terms of Use"
            subtitle="The guidelines and responsibilities that help keep NerdsHub a useful and respectful place for developers."
        >
            {/* Introduction */}
            <section className="mb-8">
                <p className="text-sm text-gray-600 leading-7">
                    These terms explain the basic rules for accessing
                    and using NerdsHub, including responsibilities
                    related to accounts, published content, and
                    interactions within the community.
                </p>
            </section>

            {/* Terms Sections */}
            <div className="space-y-7">
                {sections.map((section) => (
                    <section key={section.title}>
                        <h2 className="text-sm font-semibold text-gray-900 mb-2">
                            {section.title}
                        </h2>

                        <p className="text-sm text-gray-600 leading-6">
                            {section.text}
                        </p>
                    </section>
                ))}
            </div>

            {/* Last Updated */}
            <div className="mt-10 pt-5 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                    Last updated: November 2026
                </p>
            </div>
        </InfoPageLayout>
    );
}

export default TermsPage;
