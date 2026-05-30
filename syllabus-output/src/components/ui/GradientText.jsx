import { cx } from '../../lib/utils.js';

/** Heading text painted with the hero gradient via background-clip. */
export default function GradientText({ children, as: Tag = 'span', className, ...props }) {
  return (
    <Tag className={cx('gradient-text', className)} {...props}>
      {children}
    </Tag>
  );
}
