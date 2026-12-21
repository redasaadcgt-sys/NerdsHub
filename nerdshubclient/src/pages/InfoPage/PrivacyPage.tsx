
import InfoPageLayout from "../../components/InfoPage/InfoPageLayout";

const sections = [
    {
        title: "1. Introduction",
        text: "This Privacy Policy explains how NerdsHub collects, uses, stores, and protects information when you use the platform. It also describes the choices available to you regarding your personal information. By using NerdsHub, you acknowledge that information may be handled as described in this policy.",
    },
    {
        title: "2. Information We Collect",
        text: "NerdsHub may collect information you provide when creating or managing an account, including your username, email address, and profile information. We also collect information related to your use of the platform, such as uploaded videos, comments, likes, dislikes, subscriptions, watch history, and other interactions. Technical information may also be collected when you access the platform, such as browser information, device information, and server logs, where applicable.",
    },
    {
        title: "3. How We Use Information",
        text: "We use collected information to operate and maintain NerdsHub, manage user accounts, provide video playback, display content, support comments and other community features, maintain watch history, calculate video engagement, improve platform functionality, and identify and address technical or security issues.",
    },
    {
        title: "4. User-Generated Content",
        text: "Content you choose to publish on NerdsHub, including videos, comments, usernames, and profile information, may be visible to other users depending on your account and content settings. You are responsible for the information you choose to share publicly. Avoid including private or sensitive information in publicly accessible content.",
    },
    {
        title: "5. Cookies and Local Storage",
        text: "NerdsHub may use cookies and browser storage technologies to support authentication, maintain user sessions, remember preferences, and provide essential platform functionality. These technologies may store information necessary for the platform to work properly. Any additional tracking or analytics technologies introduced in the future will be reflected in this policy.",
    },
    {
        title: "6. Third-Party Services",
        text: "NerdsHub relies on third-party providers to support its infrastructure and functionality, including video hosting and delivery services such as Mux. These providers may process information, including uploaded video content and technical playback information, as necessary to provide their services. Their handling of information is governed by their respective privacy policies and applicable terms.",
    },
    {
        title: "7. Data Storage and Security",
        text: "Information collected through NerdsHub is processed and stored using the platform's backend, database, and supporting infrastructure. We use technical and organizational measures intended to protect information against unauthorized access, alteration, disclosure, or loss. However, no method of electronic storage or transmission over the internet can guarantee absolute security.",
    },
    {
        title: "8. Data Retention and Account Deletion",
        text: "We retain information for as long as necessary to operate NerdsHub, provide its features, maintain platform security, and meet applicable legal obligations. Temporary video playback progress information may be automatically deleted after a period of inactivity. Other information, including account details, uploaded content, and user interactions, may remain stored while needed for platform functionality. Where account deletion is available, information associated with the account will be handled in accordance with applicable requirements.",
    },
    {
        title: "9. Your Privacy Choices",
        text: "You can control some of the information you share through your account and content settings. Depending on applicable privacy laws, you may also have rights regarding access to, correction of, or deletion of your personal information. The availability and handling of these rights depend on applicable law and the platform's available procedures.",
    },
    {
        title: "10. Changes to This Policy",
        text: "This Privacy Policy may be updated as NerdsHub develops, introduces new features, or changes how information is collected and handled. Any updates will be published on this page, along with a revised last-updated date. We encourage users to review this policy periodically.",
    },
];

function PrivacyPage() {
    return (
        <InfoPageLayout
            title="Privacy Policy"
            subtitle="Learn how NerdsHub handles information and what privacy means when using the platform."
        >
            {/* Introduction Notice */}
            <div className="mb-8">
                <p className="text-sm text-gray-600 leading-7">
                    Your privacy matters. This policy describes the
                    information handling practices associated with
                    using NerdsHub and its features.
                </p>
            </div>

            {/* Policy Sections */}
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

export default PrivacyPage;
