import {
  addPost,
  INSTAGRAM_SLOT_COUNT,
  movePost,
  selectedPosts,
  togglePostOnSite,
  type InstagramPost,
  type MoveDirection,
} from '../../../domain/instagram';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

/** What the "Adicionar post" form hands over once it is valid. */
export interface InstagramPostDraft {
  readonly url: string;
  readonly photo: string;
  readonly caption: string;
}

export interface InstagramController {
  readonly toggle: (postId: string) => void;
  readonly move: (postId: string, direction: MoveDirection) => void;
  readonly openAddForm: () => void;
  /** Returns false when the post is refused, so the form keeps what was typed. */
  readonly add: (draft: InstagramPostDraft) => boolean;
  readonly requestRemoval: (post: InstagramPost) => void;
}

const NEW_POST_TONE = '#F1ECE3';

export function createInstagramController({
  data,
  dispatch,
  overlays,
  services,
  notify,
  confirm,
  nextOpenCount,
}: ControllerDependencies): InstagramController {
  const { gateway } = services;

  return {
    toggle: (postId) => {
      const next = togglePostOnSite(data.instagramPosts, postId);
      if (!next.ok) {
        notify(`O site mostra até ${INSTAGRAM_SLOT_COUNT} posts. Tire um para incluir outro.`);
        return;
      }
      if (gateway !== undefined) {
        const visibleIds = selectedPosts(next.value).map((post) => post.id);
        runGatewayAction(
          gateway.updateInstagramSelection(visibleIds),
          (posts) => {
            dispatch({ scope: 'instagram', type: 'instagramPostsReplaced', posts });
          },
          notify,
          'Não foi possível atualizar os posts exibidos na loja.',
        );
        return;
      }
      dispatch({ scope: 'instagram', type: 'instagramPostToggled', postId });
    },

    move: (postId, direction) => {
      if (gateway !== undefined) {
        const nextPosts = movePost(data.instagramPosts, postId, direction);
        const visibleIds = selectedPosts(nextPosts).map((post) => post.id);
        runGatewayAction(
          gateway.updateInstagramSelection(visibleIds),
          (posts) => {
            dispatch({ scope: 'instagram', type: 'instagramPostsReplaced', posts });
          },
          notify,
          'Não foi possível reordenar os posts do Instagram.',
        );
        return;
      }
      dispatch({ scope: 'instagram', type: 'instagramPostMoved', postId, direction });
    },

    openAddForm: () => {
      overlays.openModal({ kind: 'instagramPost', openCount: nextOpenCount() });
    },

    add: (draft) => {
      if (data.instagramPosts.some((existing) => existing.url === draft.url)) {
        notify('Esse post já está cadastrado.');
        return false;
      }
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.createInstagramPost(draft),
          (post) => {
            dispatch({ scope: 'instagram', type: 'instagramPostAdded', post });
            overlays.closeModal();
            notify('Post adicionado. Clique nele para mostrar no site.');
          },
          notify,
          'Não foi possível adicionar o post.',
        );
        return true;
      }
      const post: InstagramPost = {
        id: `post-${services.idGenerator.uniqueSuffix()}`,
        url: draft.url,
        photo: draft.photo,
        illustration: null,
        tone: NEW_POST_TONE,
        caption: draft.caption,
        createdAt: services.clock.now().toISOString(),
        position: null,
      };
      if (!addPost(data.instagramPosts, post).ok) {
        notify('Esse post já está cadastrado.');
        return false;
      }
      dispatch({ scope: 'instagram', type: 'instagramPostAdded', post });
      overlays.closeModal();
      notify('Post adicionado. Clique nele para mostrar no site.');
      return true;
    },

    requestRemoval: (post) => {
      confirm({
        title: 'Remover este post?',
        text: `“${post.caption}” sai do painel e do site. O post continua no Instagram.`,
        confirmLabel: 'Remover post',
        onConfirm: () => {
          if (gateway !== undefined) {
            runGatewayAction(
              gateway.deleteInstagramPost(post.id),
              () => {
                dispatch({ scope: 'instagram', type: 'instagramPostRemoved', postId: post.id });
                notify('Post removido.');
              },
              notify,
              'Não foi possível remover o post.',
            );
            return;
          }
          dispatch({ scope: 'instagram', type: 'instagramPostRemoved', postId: post.id });
          notify('Post removido.');
        },
      });
    },
  };
}
