import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react';

export type AnswerType = 'options' | 'yesno' | 'scale';

export interface CreatePollData {
  category: string | null;
  imageUri: string | null;
  imageUrl: string | null; // URL after upload to S3
  question: string;
  answerType: AnswerType;
  options: string[];
  scaleFrom: number;
  scaleTo: number;
  isUploading: boolean;
  uploadError: string | null;
}

interface CreatePollContextType {
  pollData: CreatePollData;
  setCategory: (category: string) => void;
  setImageUri: (uri: string | null) => void;
  setImageUrl: (url: string | null) => void;
  setQuestion: (question: string) => void;
  setAnswerType: (type: AnswerType) => void;
  setOptions: (options: string[]) => void;
  setScale: (from: number, to: number) => void;
  setIsUploading: (isUploading: boolean) => void;
  setUploadError: (error: string | null) => void;
  resetPollData: () => void;
  isComplete: () => boolean;
}

const initialPollData: CreatePollData = {
  category: null,
  imageUri: null,
  imageUrl: null,
  question: '',
  answerType: 'options',
  options: ['', ''],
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

  const setImageUri = useCallback((uri: string | null) => {
    setPollData(prev => ({ ...prev, imageUri: uri }));
  }, []);

  const setImageUrl = useCallback((url: string | null) => {
    setPollData(prev => ({ ...prev, imageUrl: url }));
  }, []);

  const setQuestion = useCallback((question: string) => {
    setPollData(prev => ({ ...prev, question }));
  }, []);

  const setAnswerType = useCallback((answerType: AnswerType) => {
    setPollData(prev => ({ ...prev, answerType }));
  }, []);

  const setOptions = useCallback((options: string[]) => {
    setPollData(prev => ({ ...prev, options }));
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
      const filledOptions = options.filter(opt => opt.trim().length > 0);
      return filledOptions.length >= 2;
    }

    if (answerType === 'scale') {
      return scaleFrom < scaleTo;
    }

    // yesno is always valid if question exists
    return true;
  }, [pollData]);

  return (
    <CreatePollContext.Provider
      value={{
        pollData,
        setCategory,
        setImageUri,
        setImageUrl,
        setQuestion,
        setAnswerType,
        setOptions,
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
