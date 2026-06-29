'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Tab,
  Tabs,
  Divider,
  Chip,
} from '@mui/material';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import HistoryIcon from '@mui/icons-material/History';
import SignupForm from '@/components/SignupForm';
import SubmissionHistory from '@/components/SubmissionHistory';
import { formConfig } from '@/config/formConfig';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleFormSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
    // Switch to history tab after 1.5s so the user sees the success state first
    setTimeout(() => setActiveTab(1), 1500);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: { xs: 3, md: 6 },
      }}
    >
      <Container maxWidth="lg">
        {/* Page header */}
        <Box sx={{ mb: 5, textAlign: 'center' }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              bgcolor: 'primary.main',
              color: 'white',
              px: 2,
              py: 0.5,
              borderRadius: 2,
              mb: 2,
            }}
          >
            <Typography variant="caption" fontWeight={700} letterSpacing={1}>
              REVEST SOLUTIONS
            </Typography>
          </Box>
          <Typography variant="h4" gutterBottom>
            User Registration
          </Typography>
          <Typography variant="body1" color="text.secondary" maxWidth={500} mx="auto">
            A dynamic, JSON-driven signup form. All fields are rendered from a config object —
            changing <code>fieldType</code> in the JSON swaps the component automatically.
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          {/* Left column: Form */}
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
              }}
            >
              {/* Tabs */}
              <Tabs
                value={activeTab}
                onChange={(_, v) => setActiveTab(v)}
                sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
              >
                <Tab
                  icon={<AssignmentIndIcon fontSize="small" />}
                  iconPosition="start"
                  label="Sign Up"
                />
                <Tab
                  icon={<HistoryIcon fontSize="small" />}
                  iconPosition="start"
                  label="Submissions"
                />
              </Tabs>

              {activeTab === 0 && (
                <SignupForm fields={formConfig.data} onSuccess={handleFormSuccess} />
              )}

              {activeTab === 1 && (
                <SubmissionHistory refreshTrigger={refreshTrigger} />
              )}
            </Paper>
          </Grid>

          {/* Right column: JSON config preview */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                height: 'fit-content',
                position: { md: 'sticky' },
                top: { md: 24 },
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} mb={1}>
                Active Field Config
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Modify <code>fieldType</code> in <code>src/config/formConfig.ts</code> to swap
                the rendered component live.
              </Typography>

              <Divider sx={{ mb: 2 }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {formConfig.data.map((field) => (
                  <Box
                    key={field.id}
                    sx={{
                      p: 1.5,
                      bgcolor: 'grey.50',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {field.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Chip
                          label={field.fieldType}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ fontSize: 10, height: 20 }}
                        />
                        {field.required && (
                          <Chip
                            label="required"
                            size="small"
                            color="error"
                            variant="outlined"
                            sx={{ fontSize: 10, height: 20 }}
                          />
                        )}
                      </Box>
                    </Box>

                    {field.listOfValues1 && (
                      <Typography variant="caption" color="text.secondary">
                        Options: {field.listOfValues1.join(' · ')}
                      </Typography>
                    )}
                    {(field.minLength || field.maxLength) && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Length: {field.minLength ?? 0}–{field.maxLength ?? '∞'}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
