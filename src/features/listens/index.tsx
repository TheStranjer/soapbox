import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';

import { useAccountLookup } from '@/api/hooks/index.ts';
import MissingIndicator from '@/components/missing-indicator.tsx';
import RelativeTimestamp from '@/components/relative-timestamp.tsx';
import ScrollableList from '@/components/scrollable-list.tsx';
import { Column } from '@/components/ui/column.tsx';
import HStack from '@/components/ui/hstack.tsx';
import Stack from '@/components/ui/stack.tsx';
import Text from '@/components/ui/text.tsx';
import { useFeatures } from '@/hooks/useFeatures.ts';
import { useListenHistory } from '@/queries/scrobbles.ts';
import { formatLength } from '@/utils/listens.ts';

import type { Scrobble } from '@/schemas/scrobble.ts';

const messages = defineMessages({
  heading: { id: 'column.listens', defaultMessage: 'Listens' },
  title: { id: 'listens.title', defaultMessage: '♪ {title}' },
  album: { id: 'listens.album', defaultMessage: 'from {album}' },
});

interface IListen {
  listen: Scrobble;
}

const Listen: React.FC<IListen> = ({ listen }) => {
  const intl = useIntl();

  const details = [
    listen.artist,
    listen.album && intl.formatMessage(messages.album, { album: listen.album }),
    listen.length !== null && formatLength(listen.length),
  ].filter(Boolean).join(' · ');

  const row = (
    <HStack alignItems='center' justifyContent='between' space={2} className='px-4 py-2'>
      <Stack className='min-w-0'>
        <Text theme={listen.external_link ? 'primary' : 'default'} className='line-clamp-2'>
          {intl.formatMessage(messages.title, { title: listen.title })}
        </Text>
        {details && <Text size='sm' theme='muted' truncate>{details}</Text>}
      </Stack>

      <RelativeTimestamp timestamp={listen.created_at} size='sm' theme='muted' className='shrink-0' />
    </HStack>
  );

  if (listen.external_link) {
    return (
      <a href={listen.external_link} target='_blank' rel='noopener noreferrer' className='block hover:bg-gray-100 dark:hover:bg-gray-800'>
        {row}
      </a>
    );
  }

  return row;
};

const Listens: React.FC = () => {
  const intl = useIntl();
  const features = useFeatures();
  const { username } = useParams<{ username: string }>();

  const { account, isUnavailable } = useAccountLookup(username);
  const { data: listens, isLoading, hasNextPage, fetchNextPage } = useListenHistory(account?.id);

  if (!features.scrobbles || isUnavailable) {
    return <MissingIndicator />;
  }

  return (
    <Column label={intl.formatMessage(messages.heading)}>
      <ScrollableList
        scrollKey='listens'
        isLoading={isLoading}
        showLoading={isLoading && listens.length === 0}
        hasMore={hasNextPage}
        onLoadMore={() => fetchNextPage({ cancelRefetch: false })}
        emptyMessage={<FormattedMessage id='empty_column.listens' defaultMessage='No listens yet.' />}
      >
        {listens.map((listen) => <Listen key={listen.id} listen={listen} />)}
      </ScrollableList>
    </Column>
  );
};

export default Listens;
