import { Icon } from './icon';

export function Feed({ items }: { items: string[][] }) {
  return (
    <ul className="activity-feed">
      {items.map(([category, text, time]) => (
        <li key={text}>
          <span className="feed-symbol">
            <Icon name="activity" size={14} />
          </span>
          <span>
            <b>{category} ·</b> {text}
          </span>
          <time>{time}</time>
        </li>
      ))}
    </ul>
  );
}
