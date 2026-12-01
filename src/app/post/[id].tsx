import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';

import {
  AppText,
  Avatar,
  BackButton,
  Button,
  Card,
  EmptyState,
  IconButton,
  LogoMark,
  Screen,
  ScreenHeader,
  Sheet,
  Tappable,
  TextField,
  useToast,
} from '@/components/ui';
import {
  Bookmark,
  Check,
  Ellipsis,
  Heart,
  Lock,
  MessageCircle,
  Plus,
  Share2,
} from '@/components/ui/icons';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { ReportSheet } from '@/features/explore/ReportSheet';
import { buildFeed } from '@/features/explore/feed';
import { useMemories } from '@/features/memories/MemoriesContext';
import { useMyList } from '@/features/my-list/MyListContext';
import { colors, layout, radii, spacing } from '@/theme';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { memories, updateMemory } = useMemories();
  const post = useMemo(() => buildFeed(memories).find((p) => p.id === id), [memories, id]);
  const { isInList, toggleInList, isSaved, toggleSaved } = useMyList();
  const gate = useSignUpGate();
  const toast = useToast();
  const [liked, setLiked] = useState(false);
  const [following, setFollowing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<string[]>([]);

  if (!post) {
    return (
      <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} />}>
        <EmptyState
          title="This post isn’t here any more"
          body="It may have been unshared or removed."
          actionLabel="Back to Explore"
          onAction={() => router.navigate('/explore')}
        />
      </Screen>
    );
  }

  const isMine = post.kind === 'mine';
  const inList = post.activityId ? isInList(post.activityId) : false;

  return (
    <Screen
      withTabBar={false}
      header={
        <View style={styles.header}>
          <BackButton />
          <View style={styles.author}>
            {isMine ? (
              <Avatar size={36} />
            ) : (
              <View style={styles.officialAvatar}>
                <LogoMark size={22} simple />
              </View>
            )}
            <View style={styles.authorText}>
              <AppText variant="cardTitle">@{post.handle}</AppText>
              <AppText variant="meta" color="textSecondary">
                {isMine ? 'Your post' : 'Idea from Little Places'}
              </AppText>
            </View>
          </View>
          {!isMine && (
            <Button
              label={following ? 'Following' : 'Follow'}
              variant="outline"
              size="sm"
              onPress={() => gate(() => setFollowing((f) => !f))}
            />
          )}
          <IconButton
            icon={Ellipsis}
            appearance="plain"
            accessibilityLabel={isMine ? 'Post options' : 'Report'}
            onPress={() => (isMine ? setOptionsOpen(true) : setReportOpen(true))}
          />
        </View>
      }
    >
      <View>
        {post.image && <Image source={post.image} style={styles.photo} contentFit="cover" />}
        {!isMine && (
          <View style={styles.ideaBadge}>
            <AppText variant="label" color="garnetDeep">
              Idea
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <IconButton
          icon={Heart}
          appearance="plain"
          active={liked}
          accessibilityLabel={liked ? 'Unlike' : 'Like'}
          onPress={() => gate(() => setLiked((l) => !l))}
        />
        <IconButton icon={MessageCircle} appearance="plain" accessibilityLabel="Comments" />
        <IconButton
          icon={Share2}
          appearance="plain"
          accessibilityLabel="Share"
          onPress={() =>
            Share.share({ message: `${post.label} — from Little Places` }).catch(() => {})
          }
        />
        <View style={styles.flex} />
        {post.activityId && (
          <IconButton
            icon={Bookmark}
            appearance="plain"
            active={isSaved(post.activityId)}
            accessibilityLabel="Save"
            onPress={() => gate(() => toggleSaved(post.activityId!))}
          />
        )}
      </View>

      <AppText>
        <AppText variant="bodyStrong">@{post.handle} </AppText>
        {post.caption}
      </AppText>

      {post.activityId && !isMine && (
        <Card style={styles.doThis}>
          <AppText variant="section" color="garnetDeep">
            Looks fun? Do this too
          </AppText>
          <Tappable
            onPress={() => router.push(`/activity/${post.activityId}`)}
            accessibilityRole="link"
            accessibilityLabel="See how"
          >
            <AppText variant="link" color="primaryInk">
              See how it works →
            </AppText>
          </Tappable>
          <Button
            label={inList ? 'In my list' : 'Add to my list'}
            icon={inList ? Check : Plus}
            variant={inList ? 'outline' : 'primary'}
            onPress={() => gate(() => toggleInList(post.activityId!))}
          />
        </Card>
      )}

      <View style={styles.comments}>
        <AppText variant="cardTitle">Comments</AppText>
        {comments.length === 0 ? (
          <AppText color="textSecondary">No comments yet. Say something kind.</AppText>
        ) : (
          comments.map((c, i) => (
            <AppText key={i}>
              <AppText variant="bodyStrong">@you </AppText>
              {c}
            </AppText>
          ))
        )}
        <TextField
          placeholder="Add a comment…"
          value={comment}
          onChangeText={setComment}
          returnKeyType="send"
          onSubmitEditing={() =>
            comment.trim() &&
            gate(() => {
              setComments((c) => [...c, comment.trim()]);
              setComment('');
            })
          }
        />
      </View>

      <ReportSheet
        visible={reportOpen}
        onClose={() => setReportOpen(false)}
        subject="post"
        handle={post.handle}
      />
      <Sheet
        visible={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        accessibilityLabel="Post options"
      >
        <AppText variant="section">Stop sharing this memory?</AppText>
        <AppText color="textSecondary">
          It’ll be removed from Explore and go back to just you. You can share it again any time.
        </AppText>
        <Button
          label="Make it private"
          icon={Lock}
          fullWidth
          onPress={() => {
            updateMemory(post.id, { visibility: 'private' });
            setOptionsOpen(false);
            toast('It’s private again');
            router.back();
          }}
        />
        <Button
          label="Keep sharing"
          variant="secondary"
          fullWidth
          onPress={() => setOptionsOpen(false)}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
  },
  author: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  authorText: { flexShrink: 1 },
  officialAvatar: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: radii.card,
    backgroundColor: colors.peach,
  },
  ideaBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -spacing.sm,
    marginHorizontal: -8,
  },
  flex: { flex: 1 },
  doThis: { backgroundColor: colors.peach, borderColor: colors.peach, gap: spacing.xs },
  comments: { gap: spacing.sm },
});
