import { defineMessages, useIntl } from 'react-intl';

import RelativeTimestamp from '@/components/relative-timestamp.tsx';
import Text from '@/components/ui/text.tsx';
import { useLatestListen } from '@/queries/scrobbles.ts';

const messages = defineMessages({
  line: { id: 'listen_line.line', defaultMessage: '♪ {listen} ·' },
  artistTitle: { id: 'listen_line.artist_title', defaultMessage: '{artist} — {title}' },
  description: { id: 'listen_line.description', defaultMessage: 'Listened to {listen}' },
});

interface IListenLine {
  accountId: string;
}

const ListenLine: React.FC<IListenLine> = ({ accountId }) => {
  const intl = useIntl();
  const listen = useLatestListen(accountId);

  if (!listen) return null;

  const label = listen.artist
    ? intl.formatMessage(messages.artistTitle, { artist: listen.artist, title: listen.title })
    : listen.title;
  const description = intl.formatMessage(messages.description, { listen: label });

  const content = (
    <>
      <Text tag='span' size='sm' theme='primary' truncate>
        {intl.formatMessage(messages.line, { listen: label })}
      </Text>
      <RelativeTimestamp timestamp={listen.created_at} size='sm' theme='muted' className='shrink-0' />
    </>
  );

  const className = 'flex min-w-0 items-center gap-1';

  if (listen.external_link) {
    return (
      <a
        href={listen.external_link}
        target='_blank'
        rel='noopener noreferrer'
        className={`${className} hover:underline`}
        title={description}
        aria-label={description}
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </a>
    );
  }

  return (
    <div className={className} title={description} aria-label={description}>
      {content}
    </div>
  );
};

export default ListenLine;
