import React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

import { createAdminRecommendation, RecommendationDraft } from '../../../../api/recommendations';
import { RecommendationForm } from '../../recommendations/recommendation-form';

type Props = {
  vkId: string,
  onClose: () => void,
  onCreated: () => void,
};

function requestErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return 'Не удалось добавить рекомендацию';
}

export function AdminRecommendationForm(props: Props): JSX.Element {
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  const submit = async (draft: RecommendationDraft) => {
    try {
      setSaving(true);
      setError('');
      await createAdminRecommendation(props.vkId, draft);
      toast.success('Рекомендация добавлена');
      props.onCreated();
    } catch (submitError) {
      const message = requestErrorMessage(submitError);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RecommendationForm
      heading='Добавить рекомендацию'
      titleId='admin-recommendation-create-title'
      submitLabel='Опубликовать'
      saving={saving}
      error={error}
      onSubmit={submit}
      onClose={props.onClose}
    />
  );
}
