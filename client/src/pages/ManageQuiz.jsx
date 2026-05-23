import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  ChevronLeft, 
  Save, 
  Plus, 
  Trash2, 
  HelpCircle, 
  AlertCircle, 
  Check, 
  Settings, 
  Image, 
  Copy, 
  Share2, 
  Layers,
  Sparkles,
  Trophy,
  Clock
} from 'lucide-react';

const ManageQuiz = () => {
  const { id } = useParams(); // If present, we are EDITING an existing quiz
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  // Core quiz details state
  const [quizDetails, setQuizDetails] = useState({
    title: '',
    description: '',
    category: 'Programming',
    difficulty: 'Medium',
    duration: 15,
    passingMarks: 6,
    negativeMarking: false,
    negativeMarksPerQuestion: 0,
    thumbnail: '',
    published: true,
  });

  // Dynamic questions array in local state
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      options: ['', '', '', ''],
      correctOption: 0,
      marks: 1,
      explanation: '',
    }
  ]);

  // Categories list for dropdown
  const categoriesList = [
    'Programming',
    'Computer Networks',
    'General Knowledge',
    'Science',
    'Aptitude',
    'Engineering',
    'Design',
    'Mathematics'
  ];

  // Fetch quiz and populated questions if editing
  useEffect(() => {
    const fetchQuizData = async () => {
      if (!isEditMode) return;
      try {
        setLoading(true);
        setError('');
        const { data } = await api.get(`/api/quizzes/${id}`);
        
        setQuizDetails({
          title: data.title || '',
          description: data.description || '',
          category: data.category || 'Programming',
          difficulty: data.difficulty || 'Medium',
          duration: data.duration || 15,
          passingMarks: data.passingMarks || 0,
          negativeMarking: data.negativeMarking || false,
          negativeMarksPerQuestion: data.negativeMarksPerQuestion || 0,
          thumbnail: data.thumbnail || '',
          published: data.published !== undefined ? data.published : true,
        });

        if (data.questions && data.questions.length > 0) {
          setQuestions(
            data.questions.map((q) => ({
              questionText: q.questionText || '',
              options: q.options || ['', '', '', ''],
              correctOption: q.correctOption !== undefined ? q.correctOption : 0,
              marks: q.marks || 1,
              explanation: q.explanation || '',
            }))
          );
        } else {
          setQuestions([]);
        }
      } catch (err) {
        console.error('Failed to load quiz details:', err);
        setError('Failed to fetch quiz data from the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizData();
  }, [id, isEditMode]);

  // Handle core inputs change
  const handleQuizChange = (e) => {
    const { name, value, type, checked } = e.target;
    setQuizDetails((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Add a blank question field to local state
  const addQuestionField = () => {
    setQuestions((prev) => [
      ...prev,
      {
        questionText: '',
        options: ['', '', '', ''],
        correctOption: 0,
        marks: 1,
        explanation: '',
      }
    ]);
  };

  // Remove a question field from local state
  const removeQuestionField = (index) => {
    if (questions.length <= 1) {
      alert('Your assessment must contain at least one question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Update specific question field
  const handleQuestionFieldChange = (index, field, value) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Update specific option in a question
  const handleOptionChange = (qIndex, optIndex, value) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const updatedOptions = [...updated[qIndex].options];
      updatedOptions[optIndex] = value;
      updated[qIndex] = { ...updated[qIndex], options: updatedOptions };
      return updated;
    });
  };

  // Dynamic calculations
  const totalQuestionsCount = questions.length;
  const calculatedTotalMarks = questions.reduce((sum, q) => sum + parseInt(q.marks || 0), 0);

  // Submit and save the entire quiz + questions atomically
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validations
    if (!quizDetails.title.trim()) {
      setError('Please fill in the quiz title.');
      return;
    }

    if (questions.length === 0) {
      setError('You must add at least one question to the quiz.');
      return;
    }

    // Verify all question contents are completed
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Please fill in the question text for Question #${i + 1}`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setError(`Please fill in all 4 choices for Question #${i + 1}`);
        return;
      }
    }

    try {
      setLoading(true);
      const payload = {
        ...quizDetails,
        totalMarks: calculatedTotalMarks,
        questions,
      };

      if (isEditMode) {
        // PUT request
        await api.put(`/api/quizzes/${id}`, payload);
        setSuccess('Quiz and questions updated successfully!');
      } else {
        // POST request
        const { data } = await api.post('/api/quizzes/create', payload);
        setSuccess('Quiz and questions created successfully!');
        // Redirect to edit mode of the newly created quiz
        setTimeout(() => {
          navigate(`/admin/quiz/edit/${data._id}`);
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to submit quiz payload:', err);
      setError(err.response?.data?.message || 'An error occurred while saving the quiz.');
    } finally {
      setLoading(false);
    }
  };

  // Copy unique share link to clipboard
  const handleCopyLink = () => {
    if (!isEditMode) return;
    const shareUrl = `${window.location.origin}/quiz/${id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteQuiz = async () => {
    if (!window.confirm(`Are you sure you want to delete this quiz permanently? This will recursively purge all its questions and submissions!`)) return;
    try {
      setLoading(true);
      await api.delete(`/api/quizzes/${id}`);
      alert('Quiz deleted successfully.');
      navigate('/admin');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete quiz');
      setLoading(false);
    }
  };

  if (loading && isEditMode && questions.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <button
          onClick={() => navigate('/admin')}
          className="inline-flex items-center space-x-2 text-sm font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition self-start"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Administrative Panel</span>
        </button>

        {isEditMode && (
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleDeleteQuiz}
              className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-xl text-xs font-bold inline-flex items-center space-x-1.5 transition self-start sm:self-auto"
            >
              <Trash2 className="w-4.5 h-4.5" />
              <span>Delete Quiz</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-750 text-white rounded-xl text-xs font-bold inline-flex items-center space-x-1.5 shadow shadow-violet-500/10 self-start sm:self-auto"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Share Link</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-2xl text-sm font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center space-x-2 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm font-semibold">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Quiz details card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
            <h3 className="text-xl font-extrabold tracking-tight flex items-center">
              <Settings className="w-5.5 h-5.5 mr-2 text-violet-600 dark:text-indigo-400" />
              <span>{isEditMode ? 'Edit Quiz details' : 'Configure New Quiz'}</span>
            </h3>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                  Quiz Title
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  value={quizDetails.title}
                  onChange={handleQuizChange}
                  className="block w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                  placeholder="e.g. JavaScript Arrays Deep Dive"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                  Description
                </label>
                <textarea
                  name="description"
                  rows="3"
                  value={quizDetails.description}
                  onChange={handleQuizChange}
                  className="block w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                  placeholder="Summarize the core topics evaluated..."
                />
              </div>

              {/* Category Dropdown, Difficulty Dropdown */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={quizDetails.category}
                    onChange={handleQuizChange}
                    className="block w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition cursor-pointer"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                    Difficulty Level
                  </label>
                  <select
                    name="difficulty"
                    value={quizDetails.difficulty}
                    onChange={handleQuizChange}
                    className="block w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition cursor-pointer"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Duration, Thumbnail URL */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    min="1"
                    required
                    value={quizDetails.duration}
                    onChange={handleQuizChange}
                    className="block w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                    Thumbnail Image URL
                  </label>
                  <input
                    type="text"
                    name="thumbnail"
                    value={quizDetails.thumbnail}
                    onChange={handleQuizChange}
                    className="block w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>

              {/* Published switch, negative marking */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="published"
                    checked={quizDetails.published}
                    onChange={handleQuizChange}
                    className="w-4 h-4 text-violet-600 bg-slate-100 border-slate-300 rounded focus:ring-violet-500"
                  />
                  <span className="text-xs font-bold text-slate-650 dark:text-slate-300">Publish immediately (visible to students)</span>
                </label>

                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="negativeMarking"
                    checked={quizDetails.negativeMarking}
                    onChange={handleQuizChange}
                    className="w-4 h-4 text-violet-600 bg-slate-100 border-slate-300 rounded focus:ring-violet-500"
                  />
                  <span className="text-xs font-bold text-slate-650 dark:text-slate-300">Enable Negative Marks</span>
                </label>

                {quizDetails.negativeMarking && (
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                      Deduction per incorrect choice
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0.1"
                      name="negativeMarksPerQuestion"
                      required
                      value={quizDetails.negativeMarksPerQuestion}
                      onChange={handleQuizChange}
                      className="block w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-750 text-white rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 shadow-lg shadow-violet-500/10 transition disabled:opacity-40"
            >
              <Save className="w-4 h-4" />
              <span>{isEditMode ? 'Update Quiz & Questions' : 'Create Quiz & Add Questions'}</span>
            </button>
          </div>

          {/* Realtime Form Summary card */}
          <div className="glass-card p-6 rounded-3xl border border-slate-105 dark:border-slate-850 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Live Preview Stats</h4>
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="space-y-1">
                <p>Total Questions</p>
                <p className="text-lg font-black text-slate-800 dark:text-slate-100">{totalQuestionsCount}</p>
              </div>
              <div className="space-y-1">
                <p>Sum of Marks</p>
                <p className="text-lg font-black text-slate-800 dark:text-slate-100">{calculatedTotalMarks} Marks</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Question Editor List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-extrabold tracking-tight flex items-center">
              <Layers className="w-5.5 h-5.5 mr-2 text-violet-600" />
              <span>Questions Sheet</span>
            </h3>
            
            <button
              type="button"
              onClick={addQuestionField}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center shadow shadow-emerald-500/10"
            >
              <Plus className="w-4 h-4 mr-1" />
              <span>Add Question</span>
            </button>
          </div>

          {questions.length > 0 ? (
            <div className="space-y-6">
              {questions.map((quest, idx) => (
                <div
                  key={idx}
                  className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-lg space-y-6 relative"
                >
                  <div className="absolute top-0 right-0 -mr-2 -mt-2 w-16 h-16 bg-white/5 rounded-full blur-xl"></div>
                  
                  {/* Row Header */}
                  <div className="flex justify-between items-center">
                    <span className="px-2.5 py-1 bg-violet-600/10 text-violet-600 dark:bg-indigo-500/10 dark:text-indigo-400 rounded-lg text-[10px] font-extrabold">
                      Question #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuestionField(idx)}
                      className="p-1.5 text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition"
                      title="Remove question"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  {/* Question Text */}
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                      Question Text
                    </label>
                    <input
                      type="text"
                      required
                      value={quest.questionText}
                      onChange={(e) => handleQuestionFieldChange(idx, 'questionText', e.target.value)}
                      className="block w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                      placeholder="Enter question wording..."
                    />
                  </div>

                  {/* 4 Choices */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {quest.options.map((opt, optIdx) => (
                      <div key={optIdx}>
                        <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                          Option Choice {String.fromCharCode(65 + optIdx)}
                        </label>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) => handleOptionChange(idx, optIdx, e.target.value)}
                          className="block w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none transition"
                          placeholder={`Enter Option ${String.fromCharCode(65 + optIdx)}`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Correct Option index, Marks */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                        Correct Answer Option
                      </label>
                      <select
                        value={quest.correctOption}
                        onChange={(e) => handleQuestionFieldChange(idx, 'correctOption', parseInt(e.target.value))}
                        className="block w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition cursor-pointer"
                      >
                        {quest.options.map((_, optIdx) => (
                          <option key={optIdx} value={optIdx}>
                            Choice {String.fromCharCode(65 + optIdx)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                        Question Marks allocation
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={quest.marks}
                        onChange={(e) => handleQuestionFieldChange(idx, 'marks', parseInt(e.target.value))}
                        className="block w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Textbook Explanation */}
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                      Textbook Explanation
                    </label>
                    <textarea
                      rows="2"
                      value={quest.explanation}
                      onChange={(e) => handleQuestionFieldChange(idx, 'explanation', e.target.value)}
                      className="block w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                      placeholder="Add an explanation for student reviews..."
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
              <AlertCircle className="w-10 h-10 mx-auto text-slate-450" />
              <div>
                <h4 className="font-extrabold text-slate-650">No questions mapped yet</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Click the "Add Question" button in the header above to start building questions for this assessment.
                </p>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default ManageQuiz;
