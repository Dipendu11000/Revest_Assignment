'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Collapse,
  Divider,
  Stack,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { SubmissionRecord } from '@/types/form.types';
import { storage } from '@/utils/storage';
import { formatDate } from '@/utils/helpers';

interface SubmissionHistoryProps {
  refreshTrigger?: number;
}

const SubmissionHistory: React.FC<SubmissionHistoryProps> = ({ refreshTrigger }) => {
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(() => {
    setSubmissions(storage.getSubmissions());
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshTrigger]);

  const handleDelete = (id: string) => {
    storage.deleteSubmission(id);
    load();
  };

  const handleClearAll = () => {
    storage.clearAll();
    load();
  };

  if (submissions.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>
        <Typography variant="body2">No submissions yet.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary">
          {submissions.length} submission{submissions.length !== 1 ? 's' : ''} saved locally
        </Typography>
        <Button
          size="small"
          startIcon={<ClearAllIcon />}
          color="error"
          onClick={handleClearAll}
        >
          Clear All
        </Button>
      </Box>

      <Stack spacing={2}>
        {submissions.map((record) => (
          <Paper
            key={record.id}
            variant="outlined"
            sx={{ borderRadius: 2, overflow: 'hidden' }}
          >
            {/* Header row */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                px: 2,
                py: 1.5,
                bgcolor: 'grey.50',
                cursor: 'pointer',
              }}
              onClick={() =>
                setExpanded((prev) => (prev === record.id ? null : record.id))
              }
            >
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  {record.formData['full_name'] || record.formData['name'] || 'Unknown'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(record.submittedAt)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Tooltip title="Delete">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(record.id);
                    }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                {expanded === record.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </Box>
            </Box>

            {/* Expanded detail */}
            <Collapse in={expanded === record.id}>
              <Divider />
              <Box sx={{ px: 2, py: 1.5, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Object.entries(record.formData).map(([key, value]) => (
                  <Chip
                    key={key}
                    label={`${key.replace(/_/g, ' ')}: ${value}`}
                    size="small"
                    variant="outlined"
                    sx={{ textTransform: 'capitalize' }}
                  />
                ))}
              </Box>
            </Collapse>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default SubmissionHistory;
