import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';

import Stack from '@/components/ui/stack.tsx';
import Text from '@/components/ui/text.tsx';
import { useRecentListens } from '@/queries/scrobbles.ts';

import type { Account } from '@/schemas/index.ts';
import type { Scrobble } from '@/schemas/scrobble.ts';

const messages = defineMessages({
  line: { id: 'profile_listens.line', defaultMessage: '♪ {listen}' },
  titleArtist: { id: 'profile_listens.title_artist', defaultMessage: '{title} by {artist}' },
});

interface IProfileListen {
  listen: Scrobble;
}

const ProfileListen: React.FC<IProfileListen> = ({ listen }) => {
  const intl = useIntl();

  const label = listen.artist
    ? intl.formatMessage(messages.titleArtist, { title: listen.title, artist: listen.artist })
    : listen.title;
  const text = intl.formatMessage(messages.line, { listen: label });

  if (listen.external_link) {
    return (
      <Text size='sm' theme='primary' truncate>
        <a href={listen.external_link} target='_blank' rel='noopener noreferrer' className='hover:underline' title={text}>
          {text}
        </a>
      </Text>
    );
  }

  return <Text size='sm' truncate title={text}>{text}</Text>;
};

interface IProfileListens {
  account: Account;
}

const ProfileListens: React.FC<IProfileListens> = ({ account }) => {
  const listens = useRecentListens(account.id);

  if (listens.length === 0) return null;

  return (
    <Stack space={1}>
      <Text size='sm' weight='semibold' theme='primary' tag='h2'>
        <FormattedMessage id='profile_listens.title' defaultMessage='Recent listens' />
      </Text>

      {listens.map((listen) => <ProfileListen key={listen.id} listen={listen} />)}

      <Text size='sm' theme='primary'>
        <Link to={`/@${account.acct}/listens`} className='hover:underline'>
          <FormattedMessage id='profile_listens.all' defaultMessage='All listens' />
        </Link>
      </Text>
    </Stack>
  );
};

export default ProfileListens;
