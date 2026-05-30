import RevealSection from '../ui/RevealSection.jsx';
import RichText from '../ui/RichText.jsx';
import CodeBlock from './CodeBlock.jsx';
import DiagramView from './DiagramView.jsx';
import Callout from './Callout.jsx';
import KeyTakeaways from './KeyTakeaways.jsx';

function SectionHeading({ children }) {
  if (!children) return null;
  return (
    <h2 className="mb-3 font-display text-2xl font-semibold text-body">{children}</h2>
  );
}

function KeyPoint({ text }) {
  if (!text) return null;
  return (
    <p
      className="mt-4 rounded-lg border-l-[3px] py-2.5 pl-4 pr-3 text-[0.95rem] font-medium text-body"
      style={{ borderColor: 'var(--accent)', background: 'rgba(34,211,238,0.07)' }}
    >
      <span className="mr-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
        Key point ·
      </span>
      {text}
    </p>
  );
}

/** Renders a single lesson section based on its `type`. */
function Section({ section }) {
  switch (section.type) {
    case 'intro':
      return (
        <div>
          <SectionHeading>{section.heading}</SectionHeading>
          <RichText
            text={section.body}
            className="prose-lesson text-lg leading-relaxed text-body-secondary [&:not(:last-child)]:mb-4"
          />
        </div>
      );

    case 'concept':
      return (
        <div>
          <SectionHeading>{section.heading}</SectionHeading>
          <RichText
            text={section.body}
            className="prose-lesson [&:not(:last-child)]:mb-4"
          />
          <KeyPoint text={section.keyPoint} />
          {section.diagram && (
            <div className="mt-5">
              <DiagramView
                code={section.diagram.description}
                alt={section.heading ? `Diagram: ${section.heading}` : undefined}
              />
            </div>
          )}
        </div>
      );

    case 'code-example':
      return (
        <div>
          <SectionHeading>{section.heading}</SectionHeading>
          <CodeBlock
            code={section.code}
            language={section.language}
            filename={section.filename}
            annotations={section.annotations}
          />
        </div>
      );

    case 'callout':
      return <Callout style={section.style} body={section.body} />;

    case 'summary':
      return <KeyTakeaways items={section.keyTakeaways} />;

    default:
      return null;
  }
}

/** Renders all lesson sections with staggered scroll reveals. */
export default function LessonView({ sections = [] }) {
  return (
    <div className="space-y-10">
      {sections.map((section, i) => (
        <RevealSection key={i} index={i % 4}>
          <Section section={section} />
        </RevealSection>
      ))}
    </div>
  );
}
