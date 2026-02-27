import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react';

export type AnswerType = 'options' | 'yesno' | 'scale';

export interface OptionData {
  text: string;
}

export interface CreatePollData {
  category: string | null;
  communityId: string | null;
  communityName: string | null;
  imageUri: string | null;
  imageUrl: string | null;
  carouselImageUris: string[];
  carouselImageUrls: string[];
  question: string;
  answerType: AnswerType;
  options: OptionData[];
  correctOptionIndex: number | null;
  scaleFrom: number;
  scaleTo: number;
  isUploading: boolean;
  uploadError: string | null;
}

interface CreatePollContextType {
  pollData: CreatePollData;
  setCategory: (category: string) => void;
  setCommunity: (id: string | null, name: string | null) => void;
  setImageUri: (uri: string | null) => void;
  setImageUrl: (url: string | null) => void;
  setCarouselImageUris: (uris: string[]) => void;
  setCarouselImageUrls: (urls: string[]) => void;
  setQuestion: (question: string) => void;
  setAnswerType: (type: AnswerType) => void;
  setOptions: (options: OptionData[]) => void;
  setCorrectOptionIndex: (index: number | null) => void;
  setScale: (from: number, to: number) => void;
  setIsUploading: (isUploading: boolean) => void;
  setUploadError: (error: string | null) => void;
  resetPollData: () => void;
  isComplete: () => boolean;
}

const initialPollData: CreatePollData = {
  category: null,
  communityId: null,
  communityName: null,
  imageUri: null,
  imageUrl: null,
  carouselImageUris: [],
  carouselImageUrls: [],
  question: '',
  answerType: 'options',
  options: [{ text: '' }, { text: '' }],
  correctOptionIndex: null,
  scaleFrom: 1,
  scaleTo: 10,
  isUploading: false,
  uploadError: null,
};

const CreatePollContext = createContext<CreatePollContextType | null>(null);

export function CreatePollProvider({ children }: { children: ReactNode }) {
  const [pollData, setPollData] = useState<CreatePollData>(initialPollData);

  const setCategory = useCallback((category: string) => {
    setPollData(prev => ({ ...prev, category }));
  }, []);

  const setCommunity = useCallback((communityId: string | null, communityName: string | null) => {
    setPollData(prev => ({ ...prev, communityId, communityName }));
  }, []);

  const setImageUri = useCallback((uri: string | null) => {
    setPollData(prev => ({ ...prev, imageUri: uri }));
  }, []);

  const setImageUrl = useCallback((url: string | null) => {
    setPollData(prev => ({ ...prev, imageUrl: url }));
  }, []);

  const setCarouselImageUris = useCallback((carouselImageUris: string[]) => {
    setPollData(prev => ({ ...prev, carouselImageUris }));
  }, []);

  const setCarouselImageUrls = useCallback((carouselImageUrls: string[]) => {
    setPollData(prev => ({ ...prev, carouselImageUrls }));
  }, []);

  const setQuestion = useCallback((question: string) => {
    setPollData(prev => ({ ...prev, question }));
  }, []);

  const setAnswerType = useCallback((answerType: AnswerType) => {
    setPollData(prev => ({ ...prev, answerType }));
  }, []);

  const setOptions = useCallback((options: OptionData[]) => {
    setPollData(prev => ({ ...prev, options }));
  }, []);

  const setCorrectOptionIndex = useCallback((correctOptionIndex: number | null) => {
    setPollData(prev => ({ ...prev, correctOptionIndex }));
  }, []);

  const setScale = useCallback((scaleFrom: number, scaleTo: number) => {
    setPollData(prev => ({ ...prev, scaleFrom, scaleTo }));
  }, []);

  const setIsUploading = useCallback((isUploading: boolean) => {
    setPollData(prev => ({ ...prev, isUploading }));
  }, []);

  const setUploadError = useCallback((uploadError: string | null) => {
    setPollData(prev => ({ ...prev, uploadError }));
  }, []);

  const resetPollData = useCallback(() => {
    setPollData(initialPollData);
  }, []);

  const isComplete = useCallback(() => {
    const { category, question, answerType, options, scaleFrom, scaleTo } = pollData;

    if (!category || !question.trim()) return false;

    if (answerType === 'options') {
      const filledOptions = options.filter(opt => opt.text.trim().length > 0);
      return filledOptions.length >= 2;
    }

    if (answerType === 'scale') {
      return scaleFrom < scaleTo;
    }

    return true;
  }, [pollData]);

  return (
    <CreatePollContext.Provider
      value={{
        pollData,
        setCategory,
        setCommunity,
        setImageUri,
        setImageUrl,
        setCarouselImageUris,
        setCarouselImageUrls,
        setQuestion,
        setAnswerType,
        setOptions,
        setCorrectOptionIndex,
        setScale,
        setIsUploading,
        setUploadError,
        resetPollData,
        isComplete,
      }}
    >
      {children}
    </CreatePollContext.Provider>
  );
}

export function useCreatePoll() {
  const context = useContext(CreatePollContext);
  if (!context) {
    throw new Error('useCreatePoll must be used within a CreatePollProvider');
  }
  return context;
}
