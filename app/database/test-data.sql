-- Test data for db-test only: invented values, loaded after schema.sql when the container starts empty.
-- Accounts: admin/admin, manager/manager, consultant/consultant, inactive/inactive (deactivated).

INSERT INTO communities (label) VALUES
	('Commune de Brumelin'),
	('Commune de Sarvalen'),
	('Commune de Fontarreau'),
	('Commune de Lauzenac'),
	('Commune de Montclarel'),
	('Commune de Vaudrimont'),
	('Commune de Pontarvelle'),
	('Commune de Cormeval'),
	('Commune de Saint-Aurelmont'),
	('Communauté de communes des Trois Combes'),
	('Communauté de communes du Plateau d''Ervigne'),
	('Communauté de communes Bassin de Lorvenne'),
	('Communauté d''agglomération du Val de Sarmance'),
	('Communauté d''agglomération Rives de Tarvelle'),
	('Métropole de Castelvaire'),
	('Département de l''Estrelanque'),
	('Département des Hautes-Corbières d''Ouest'),
	('Région Aurelande'),
	('Syndicat mixte de l''Eau de la Brume'),
	('Syndicat intercommunal des Écoles de Fontarreau'),
	('CCAS de Brumelin'),
	('Office de tourisme intercommunal de Lorvenne');

-- Collectivité désactivée (RG14) : absente des listes déroulantes
INSERT INTO communities (label, is_active) VALUES
	('Commune de Valdorine', FALSE);

INSERT INTO consultations (label) VALUES
	('Direct'),
	('Doubletrade'),
	('Autre');

-- Type de consultation désactivé (RG14) : absent des listes déroulantes
INSERT INTO consultations (label, is_active) VALUES
	('Courrier', FALSE);

INSERT INTO divisions (label) VALUES
	('Finances'),
	('Restauration'),
	('Transition écologique'),
	('Culture'),
	('Santé'),
	('Communication'),
	('Juridique'),
	('Territoire');

-- Division désactivée (RG14) : absente des listes déroulantes
INSERT INTO divisions (label, is_active) VALUES
	('Archives', FALSE);

INSERT INTO subjects (label) VALUES
	('Analyse financière rétrospective et prospective'),
	('Assistance financière, fiscale et comptable'),
	('Direction par intérim'),
	('Pacte financier et fiscal'),
	('Contrôle de gestion'),
	('Audit organisationnel et financier'),
	('Tarification des services publics'),
	('Délégation de service public et concessions'),
	('Transfert de compétences'),
	('Restauration scolaire'),
	('Équipements culturels et sportifs'),
	('Projet de territoire et prospective'),
	('Formation des élus et des agents'),
	('Montage de dossiers de financement'),
	('Communication stratégique et relations publiques'),
	('Gestion des ressources humaines'),
	('Accompagnement au changement'),
	('Transformation numérique'),
	('Développement durable'),
	('Innovation et recherche'),
	('Évaluation et suivi des politiques publiques'),
	('Planification stratégique et gouvernance'),
	('Gestion de projet et coordination'),
	('Gestion des risques et conformité');

-- Sujet désactivé (RG14) : absent des listes déroulantes
INSERT INTO subjects (label, is_active) VALUES
	('Passage à l''euro', FALSE);

INSERT INTO users (email, hashed_password, first_name, last_name, role, is_active) VALUES
	('admin@example.com', '$argon2id$v=19$m=19456,t=2,p=1$JHwatMMb+sZvndDNB/XUIw$BrmLxPH3xKLJ2Jgf5U308IneHpnNtj8nSxbIUTfbPmI', 'admin', 'SGAO1', 'admin', TRUE),
	('manager@example.com', '$argon2id$v=19$m=19456,t=2,p=1$i1p6MnlBB2lNxTLit2cxrA$sW6/S3Bs7XGGHO0evXNitRhekTT8WSIOvpG48e8crGM', 'manager', 'SGAO2', 'manager', TRUE),
	('consultant@example.com', '$argon2id$v=19$m=19456,t=2,p=1$fs2DSd6pO6Z+OE3v9SuFKw$E8KYz816kPqwHAizDyjMePOLMNAP3ZWJc4Kk9NgCyxo', 'consultant', 'SGAO3', 'consultant', TRUE),
	('inactive@example.com', '$argon2id$v=19$m=19456,t=2,p=1$tn/jYm+5pVwoAfGKRPPI0A$xIJiCAMDT4pkTNrLBkvZsRah+WwFpyiD1qI1P+F9qqA', 'inactive', 'SGAO4', 'consultant', FALSE);

INSERT INTO tenders (division_id, community_id, subject_id, consultation_id, consultation_detail, send_date, return_date, quote_price, result, price_position, tech_position, note, win_price, winner_name, discount, final_amount, creator_id, is_active, updated_by) VALUES
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Commune de Brumelin'), (SELECT id FROM subjects WHERE label = 'Analyse financière rétrospective et prospective'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2025-02-10', '2025-03-21', 18500, 'Remportée', 'Offre dans la moyenne basse des candidats', 'Méthodologie jugée claire et complète', 'Exemple fictif de référence remportée', NULL, 'SPQR', 5, 17575, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Communauté de communes des Trois Combes'), (SELECT id FROM subjects WHERE label = 'Pacte financier et fiscal'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2025-03-04', '2025-04-15', 32000, 'Remportée', 'Prix proche de l''enveloppe annoncée', 'Bonne note sur l''accompagnement des élus', NULL, NULL, 'SPQR', NULL, 32000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Département de l''Estrelanque'), (SELECT id FROM subjects WHERE label = 'Assistance financière, fiscale et comptable'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2025-05-19', '2025-07-02', 74000, 'Remportée', NULL, 'Équipe jugée adaptée à la taille du Département', NULL, NULL, 'SPQR', 10, 66600, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Restauration'), (SELECT id FROM communities WHERE label = 'Syndicat intercommunal des Écoles de Fontarreau'), (SELECT id FROM subjects WHERE label = 'Restauration scolaire'), (SELECT id FROM consultations WHERE label = 'Autre'), 'Consultation via une plateforme d''achats groupés', '2025-09-08', '2025-10-20', 9800, 'Remportée', NULL, NULL, NULL, NULL, 'SPQR', NULL, 9800, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Commune de Sarvalen'), (SELECT id FROM subjects WHERE label = 'Contrôle de gestion'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2025-01-27', '2025-03-10', 21500, 'Perdue', 'Offre plus chère que celle du cabinet retenu', 'Méthodologie jugée correcte mais peu différenciante', NULL, 16900, 'Cabinet Alpha Conseil', NULL, 21500, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Culture'), (SELECT id FROM communities WHERE label = 'Communauté d''agglomération du Val de Sarmance'), (SELECT id FROM subjects WHERE label = 'Équipements culturels et sportifs'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2025-04-14', '2025-06-03', 45000, 'Perdue', NULL, 'Références jugées insuffisantes sur le sujet', 'Retour détaillé non communiqué', NULL, 'Atelier Finances Publiques', NULL, 45000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Transition écologique'), (SELECT id FROM communities WHERE label = 'Région Aurelande'), (SELECT id FROM subjects WHERE label = 'Projet de territoire et prospective'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2025-06-23', '2025-08-04', 118000, 'Perdue', 'Écart de prix important avec le premier', NULL, NULL, 96500, 'Groupement Delta Territoires', NULL, 118000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Commune de Fontarreau'), (SELECT id FROM subjects WHERE label = 'Direction par intérim'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2025-08-18', '2025-09-05', 27500, 'Perdue', NULL, NULL, 'Poste pourvu en interne', NULL, NULL, NULL, 27500, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Communauté de communes du Plateau d''Ervigne'), (SELECT id FROM subjects WHERE label = 'Tarification des services publics'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2025-10-06', '2025-11-17', 12400, 'Perdue', NULL, NULL, NULL, 9800, 'Cabinet Alpha Conseil', NULL, 12400, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Métropole de Castelvaire'), (SELECT id FROM subjects WHERE label = 'Délégation de service public et concessions'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2026-03-09', NULL, 58000, 'En cours', NULL, NULL, 'Réponse attendue au printemps', NULL, NULL, NULL, 58000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Commune de Lauzenac'), (SELECT id FROM subjects WHERE label = 'Assistance financière, fiscale et comptable'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2026-04-21', NULL, 15200, 'En cours', NULL, NULL, NULL, NULL, NULL, NULL, 15200, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Culture'), (SELECT id FROM communities WHERE label = 'Commune de Montclarel'), (SELECT id FROM subjects WHERE label = 'Équipements culturels et sportifs'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2026-06-02', NULL, 23800, 'En cours', NULL, NULL, NULL, NULL, NULL, 5, 22610, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Transition écologique'), (SELECT id FROM communities WHERE label = 'Syndicat mixte de l''Eau de la Brume'), (SELECT id FROM subjects WHERE label = 'Audit organisationnel et financier'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2026-09-14', NULL, 39000, 'En cours', NULL, NULL, NULL, NULL, NULL, NULL, 39000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Communauté d''agglomération Rives de Tarvelle'), (SELECT id FROM subjects WHERE label = 'Transfert de compétences'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2026-02-16', NULL, 41000, 'En suspens', NULL, NULL, 'Procédure suspendue par la collectivité', NULL, NULL, NULL, 41000, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Département des Hautes-Corbières d''Ouest'), (SELECT id FROM subjects WHERE label = 'Montage de dossiers de financement'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2026-05-11', NULL, 17300, 'En suspens', NULL, NULL, NULL, NULL, NULL, NULL, 17300, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Restauration'), (SELECT id FROM communities WHERE label = 'Commune de Vaudrimont'), (SELECT id FROM subjects WHERE label = 'Restauration scolaire'), (SELECT id FROM consultations WHERE label = 'Doubletrade'), NULL, '2026-07-06', NULL, 8600, 'En suspens', NULL, NULL, 'Recrutement en cours côté collectivité', NULL, NULL, NULL, 8600, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'CCAS de Brumelin'), (SELECT id FROM subjects WHERE label = 'Formation des élus et des agents'), (SELECT id FROM consultations WHERE label = 'Autre'), 'Appel à candidatures sur le site de l''association', '2026-08-24', NULL, 4200, 'En cours', NULL, NULL, NULL, NULL, NULL, NULL, 4200, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Communication'), (SELECT id FROM communities WHERE label = 'Office de tourisme intercommunal de Lorvenne'), (SELECT id FROM subjects WHERE label = 'Communication stratégique et relations publiques'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2026-10-12', NULL, 9800, 'En cours', NULL, NULL, 'Exemple fictif de référence en cours, sans date de retour', NULL, NULL, NULL, NULL, (SELECT id FROM users WHERE email = 'admin@example.com'), TRUE, NULL),
	((SELECT id FROM divisions WHERE label = 'Finances'), (SELECT id FROM communities WHERE label = 'Commune de Sarvalen'), (SELECT id FROM subjects WHERE label = 'Contrôle de gestion'), (SELECT id FROM consultations WHERE label = 'Direct'), NULL, '2025-11-03', '2025-12-12', 14200, 'Perdue', NULL, NULL, 'Référence retirée de la liste par l''administrateur (exemple de désactivation)', NULL, NULL, NULL, 14200, (SELECT id FROM users WHERE email = 'admin@example.com'), FALSE, (SELECT id FROM users WHERE email = 'admin@example.com'));

INSERT INTO assignments (user_id, tender_id, assigned_by) VALUES
	((SELECT id FROM users WHERE email = 'admin@example.com'), 1, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 1, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 1, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 2, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 2, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 3, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 3, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 4, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 4, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 5, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 5, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 6, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 6, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 7, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 7, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 7, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 8, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 9, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 9, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 10, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 10, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 11, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 11, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 12, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 12, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 12, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 13, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 14, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 14, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 15, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 15, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 16, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 17, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 17, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 18, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'manager@example.com'), 18, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'admin@example.com'), 19, (SELECT id FROM users WHERE email = 'admin@example.com')),
	((SELECT id FROM users WHERE email = 'consultant@example.com'), 19, (SELECT id FROM users WHERE email = 'admin@example.com'));
