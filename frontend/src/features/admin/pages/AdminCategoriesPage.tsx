import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/routes';
import { ADMIN_DEPARTMENT_OPTIONS } from '@/mocks/data/mockAdminCatalog';

import {
  AdminCatalogToolbar,
  AdminCategoryGroupTable,
  AdminCategoryModal,
  AdminSubjectModal,
  AdminSubjectTable,
  AdminSuggestionTable,
} from '../components';
import { useAdminCatalog, useAdminCatalogMutations } from '../hooks';
import {
  AdminCatalogFilter,
  AdminCatalogMainTab,
  AdminCatalogStatusFilter,
  AdminCategoryFormPayload,
  AdminCategoryGroupItem,
  AdminStudentCatalogSuggestion,
  AdminSubjectFormPayload,
  AdminSubjectItem,
} from '../types';

export const AdminCategoriesPage: React.FC = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminCatalogMainTab>('SUBJECTS');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [status, setStatus] = useState<AdminCatalogStatusFilter>('ALL');
  const [page, setPage] = useState(0);

  const [mutatingId, setMutatingId] = useState<string | null>(null);

  // Subject Modal state
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<AdminSubjectItem | null>(null);
  const [subjectPrefill, setSubjectPrefill] =
    useState<Partial<AdminSubjectFormPayload> | null>(null);

  // Category Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<AdminCategoryGroupItem | null>(null);
  const [categoryPrefill, setCategoryPrefill] =
    useState<Partial<AdminCategoryFormPayload> | null>(null);

  // If creating from a student suggestion, remember suggestionId so submit marks it APPROVED
  const [pendingSuggestionId, setPendingSuggestionId] = useState<string | null>(null);

  const filter: AdminCatalogFilter = useMemo(
    () => ({
      tab,
      search,
      department,
      status,
      page,
      size: 5,
    }),
    [tab, search, department, status, page]
  );

  const { data, isLoading, isError, refetch } = useAdminCatalog(filter);
  const {
    createSubjectAsync,
    updateSubjectAsync,
    createCategoryAsync,
    updateCategoryAsync,
    decideSuggestionAsync,
    isSubmittingSubject,
    isSubmittingCategory,
  } = useAdminCatalogMutations();

  const overview = data?.data;
  const counts = overview?.counts || {
    subjectsTotal: 0,
    categoriesTotal: 0,
    pendingSuggestionsCount: 0,
  };
  const subjectsData = overview?.subjects;
  const categoriesList = useMemo(
    () => overview?.categories.items || [],
    [overview]
  );
  const parentOptions = useMemo(
    () => categoriesList.filter((c) => c.level === 1),
    [categoriesList]
  );
  const suggestionsList = useMemo(
    () => overview?.suggestions.items || [],
    [overview]
  );
  const departmentNames = useMemo(
    () => ADMIN_DEPARTMENT_OPTIONS.map((d) => d.name),
    []
  );

  const handleOpenCreateSubject = () => {
    setEditingSubject(null);
    setSubjectPrefill(null);
    setPendingSuggestionId(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenEditSubject = (subject: AdminSubjectItem) => {
    setEditingSubject(subject);
    setSubjectPrefill(null);
    setPendingSuggestionId(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryPrefill(null);
    setPendingSuggestionId(null);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (category: AdminCategoryGroupItem) => {
    setEditingCategory(category);
    setCategoryPrefill(null);
    setPendingSuggestionId(null);
    setIsCategoryModalOpen(true);
  };

  const handleSubmitSubject = async (
    payload: AdminSubjectFormPayload,
    editingId?: string
  ) => {
    if (editingId) {
      await updateSubjectAsync({ id: editingId, payload });
    } else {
      await createSubjectAsync(payload);
      if (pendingSuggestionId) {
        await decideSuggestionAsync({
          id: pendingSuggestionId,
          payload: { decision: 'APPROVED', note: '__PREFILLED_SKIP_AUTO__' },
        });
      }
    }
    setPendingSuggestionId(null);
    setIsSubjectModalOpen(false);
  };

  const handleToggleSubjectStatus = async (subject: AdminSubjectItem) => {
    try {
      setMutatingId(subject.id);
      await updateSubjectAsync({
        id: subject.id,
        payload: { status: subject.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE' },
      });
      if (editingSubject?.id === subject.id) {
        setIsSubjectModalOpen(false);
      }
    } finally {
      setMutatingId(null);
    }
  };

  const handleSubmitCategory = async (
    payload: AdminCategoryFormPayload,
    editingId?: string
  ) => {
    if (editingId) {
      await updateCategoryAsync({ id: editingId, payload });
    } else {
      await createCategoryAsync(payload);
      if (pendingSuggestionId) {
        await decideSuggestionAsync({
          id: pendingSuggestionId,
          payload: { decision: 'APPROVED', note: '__PREFILLED_SKIP_AUTO__' },
        });
      }
    }
    setPendingSuggestionId(null);
    setIsCategoryModalOpen(false);
  };

  const handleToggleCategoryStatus = async (category: AdminCategoryGroupItem) => {
    try {
      setMutatingId(category.id);
      await updateCategoryAsync({
        id: category.id,
        payload: { status: category.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE' },
      });
    } finally {
      setMutatingId(null);
    }
  };

  const handleApproveAndPrefillSuggestion = (sug: AdminStudentCatalogSuggestion) => {
    setPendingSuggestionId(sug.id);
    if (sug.kind === 'SUBJECT') {
      setEditingSubject(null);
      setSubjectPrefill({
        code: sug.proposedCode || '',
        name: sug.proposedName,
        departmentName: sug.departmentOrParent,
        syllabusSummary: sug.reason,
        status: 'ACTIVE',
      });
      setIsSubjectModalOpen(true);
    } else {
      const matchedParent = parentOptions.find(
        (p) => p.name === sug.departmentOrParent
      );
      setEditingCategory(null);
      setCategoryPrefill({
        name: sug.proposedName,
        parentId: matchedParent?.id || null,
        description: sug.reason,
        requireCourseCode: false,
        status: 'ACTIVE',
      });
      setIsCategoryModalOpen(true);
    }
  };

  const handleDecideSuggestion = async (
    sug: AdminStudentCatalogSuggestion,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    try {
      setMutatingId(sug.id);
      await decideSuggestionAsync({
        id: sug.id,
        payload: { decision },
      });
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <AdminCatalogToolbar
        activeTab={tab}
        counts={counts}
        filter={filter}
        departmentOptions={departmentNames}
        onTabChange={(nextTab) => {
          setTab(nextTab);
          setPage(0);
        }}
        onSearchChange={(nextSearch) => {
          setSearch(nextSearch);
          setPage(0);
        }}
        onDepartmentChange={(nextDept) => {
          setDepartment(nextDept);
          setPage(0);
        }}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus);
          setPage(0);
        }}
        onOpenCreateSubject={handleOpenCreateSubject}
        onOpenCreateCategory={handleOpenCreateCategory}
      />

      {tab === 'SUBJECTS' && (
        <AdminSubjectTable
          items={subjectsData?.items || []}
          page={subjectsData?.page ?? page}
          size={subjectsData?.size ?? 5}
          total={subjectsData?.total ?? 0}
          totalDisplayLabel={counts.subjectsTotal}
          totalPages={subjectsData?.totalPages ?? 1}
          isLoading={isLoading}
          isError={isError}
          mutatingId={mutatingId}
          onEditSubject={handleOpenEditSubject}
          onToggleStatus={handleToggleSubjectStatus}
          onNavigatePostsByCourse={(courseCode) => {
            navigate(`${ROUTES.POSTS.LIST}?q=${encodeURIComponent(courseCode)}`);
          }}
          onPageChange={setPage}
          onRetry={() => refetch()}
        />
      )}

      {tab === 'CATEGORIES' && (
        <AdminCategoryGroupTable
          items={categoriesList}
          isLoading={isLoading}
          mutatingId={mutatingId}
          onEditCategory={handleOpenEditCategory}
          onToggleStatus={handleToggleCategoryStatus}
          onOpenCreateCategory={handleOpenCreateCategory}
        />
      )}

      {tab === 'SUGGESTIONS' && (
        <AdminSuggestionTable
          items={suggestionsList}
          isLoading={isLoading}
          mutatingId={mutatingId}
          onApproveAndPrefill={handleApproveAndPrefillSuggestion}
          onQuickApprove={(sug) => handleDecideSuggestion(sug, 'APPROVED')}
          onReject={(sug) => handleDecideSuggestion(sug, 'REJECTED')}
        />
      )}

      <AdminSubjectModal
        subject={editingSubject}
        prefill={subjectPrefill}
        isOpen={isSubjectModalOpen}
        isSubmitting={isSubmittingSubject}
        onClose={() => {
          setIsSubjectModalOpen(false);
          setPendingSuggestionId(null);
        }}
        onSubmit={handleSubmitSubject}
        onSuspendSubject={handleToggleSubjectStatus}
      />

      <AdminCategoryModal
        category={editingCategory}
        prefill={categoryPrefill}
        parentOptions={parentOptions}
        isOpen={isCategoryModalOpen}
        isSubmitting={isSubmittingCategory}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setPendingSuggestionId(null);
        }}
        onSubmit={handleSubmitCategory}
      />
    </div>
  );
};

export default AdminCategoriesPage;
